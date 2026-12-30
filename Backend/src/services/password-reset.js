const { randomBytes, createHash } = require('node:crypto');
const User = require('../models/user.model');

const hashToken = token => createHash('sha256').update(token).digest('hex');

function frontendOrigin() {
    const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const url = new URL(process.env.FRONTEND_ORIGIN || (domain ? 'https://' + domain : 'http://localhost:5173'));
    if (url.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
        throw new Error('Password recovery requires an HTTPS frontend origin');
    }
    return url.origin;
}

async function createResetLink(email, method) {
    const origin = frontendOrigin();
    const token = randomBytes(32).toString('base64url');
    const now = Date.now();
    const filter = { email, password: { $type: 'string' }, oauthId: { $exists: false } };
    const fields = { resetTokenHash: hashToken(token), resetExpiresAt: new Date(now + 15 * 60000) };
    if (method === 'google') {
        // Registration preserves capitalization, while Google returns a canonical address.
        const account = await User.findOne(filter, 'email').collation({ locale: 'en', strength: 2 });
        if (!account || account.email.toLowerCase() !== email) return null;
        filter.email = account.email;
        filter._id = account._id;
    }
    if (method === 'email') {
        filter.$or = [
            { resetEmailSentAt: { $exists: false } },
            { resetEmailSentAt: { $lte: new Date(now - 60000) } }
        ];
        fields.resetEmailSentAt = new Date(now);
    }
    const user = await User.findOneAndUpdate(filter, { $set: fields }, { projection: { email: 1 } });
    if (!user) return null;
    // Keep the token out of server request URLs and referrers.
    return { email: user.email, link: origin + '/reset-password#' + token };
}

module.exports = { createResetLink, hashToken };
