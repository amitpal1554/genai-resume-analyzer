const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { z } = require('zod');
const nodemailer = require('nodemailer');
const { createResetLink, hashToken } = require('../services/password-reset');

// No default mail server. The operator must opt in and supply their own TLS relay.
function emailEnabled() {
    return Boolean(process.env.RESET_SMTP_HOST && process.env.RESET_SMTP_FROM &&
        process.env.RESET_SMTP_USER && process.env.RESET_SMTP_PASS);
}

router.get('/password-recovery-options', (req, res) => {
    res.set('Cache-Control', 'no-store').json({
        email: emailEnabled(),
        google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.JWT_SECRET)
    });
});

async function sendResetEmail(email) {
    const recovery = await createResetLink(email, 'email');
    if (!recovery) return;
    const port = Number(process.env.RESET_SMTP_PORT || 465);
    const relay = nodemailer.createTransport({
        host: process.env.RESET_SMTP_HOST, port, secure: port === 465, requireTLS: true,
        auth: { user: process.env.RESET_SMTP_USER, pass: process.env.RESET_SMTP_PASS },
        connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000
    });
    try {
        await relay.sendMail({
            from: process.env.RESET_SMTP_FROM,
            to: recovery.email,
            subject: 'Reset your GenAI password',
            text: 'Use this link within 15 minutes to choose a new password.\n\n' + recovery.link +
                '\n\nIf you did not request this, you can ignore this email.'
        });
    } catch {
        console.error('Password reset email failed. Check the configured SMTP relay.');
    }
}

router.post('/forgot-password', async (req, res) => {
    const email = z.string().trim().max(254).email().safeParse(req.body?.email);
    if (!email.success) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (!emailEnabled()) return res.status(503).json({ message: 'Email recovery is unavailable.' });
    await Promise.all([
        sendResetEmail(email.data),
        new Promise(resolve => setTimeout(resolve, 1500))
    ]);
    res.json({ message: 'If this email has a password account, check your inbox for a reset link.' });
});

router.post('/reset-password', async (req, res) => {
    const { token, password } = req.body || {};
    const invalid = () => res.status(400).json({ message: 'This link is invalid or expired. Request a new link.' });
    if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token)) return invalid();
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ message: 'Use at least 8 characters and at most 72 bytes for your password.' });
    }

    const activeLink = () => ({ resetTokenHash: hashToken(token), resetExpiresAt: { $gt: new Date() } });
    if (!await User.exists(activeLink())) return invalid();
    const hash = await bcrypt.hash(password, 10);
    // Recheck expiry and consume the token atomically, even for simultaneous submissions.
    const result = await User.updateOne(activeLink(), {
        $set: { password: hash },
        $inc: { sessionVersion: 1 },
        $unset: { resetTokenHash: 1, resetExpiresAt: 1 }
    });
    if (!result.modifiedCount) return invalid();
    res.json({ message: 'Password updated. Sign in with your new password.' });
});

module.exports = router;
