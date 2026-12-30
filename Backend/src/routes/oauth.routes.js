const router = require('express').Router();
const { randomBytes, createHash } = require('node:crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { tokenCookieOptions } = require('../controllers/auth.controller');
const { createResetLink } = require('../services/password-reset');

const providers = {
    google: {
        authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
        token: 'https://oauth2.googleapis.com/token',
        scope: 'openid email profile'
    }
};

async function request(url, options) {
    const response = await fetch(url, {
        ...options, signal: AbortSignal.timeout(10000), redirect: 'error',
        headers: { Accept: 'application/json', ...options.headers }
    });
    if (!response.ok) throw new Error('Provider request failed');
    return response.json();
}

async function identity(token) {
    const options = { headers: { Authorization: 'Bearer ' + token } };
    const profile = await request('https://openidconnect.googleapis.com/v1/userinfo', options);
    return { id: profile.sub, email: profile.email_verified === true && profile.email, hostedDomain: profile.hd };
}

router.param('provider', (req, res, next, provider) => {
    if (!Object.hasOwn(providers, provider)) return res.sendStatus(404);
    const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const frontend = process.env.FRONTEND_ORIGIN || (domain ? 'https://' + domain : 'http://localhost:5173');
    const origin = process.env.OAUTH_ORIGIN || frontend;
    const prefix = provider.toUpperCase();
    const client_id = process.env[prefix + '_CLIENT_ID'];
    const secret = process.env[prefix + '_CLIENT_SECRET'];
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    res.locals.fail = reason => res.redirect(frontend + '/login?oauth=' + reason);
    if (!client_id || !secret || !process.env.JWT_SECRET) return res.locals.fail('setup');
    const path = '/api/auth/oauth/' + provider + '/callback';
    Object.assign(res.locals, {
        frontend, secret, provider: providers[provider],
        params: { client_id, redirect_uri: origin + path },
        cookie: { httpOnly: true, sameSite: 'lax', secure: origin.startsWith('https:'), path }
    });
    next();
});

const random = () => randomBytes(32).toString('base64url');

router.get('/:provider', (req, res) => {
    const { provider, params, cookie } = res.locals;
    const state = (req.query.recover === 'password' ? 'reset-' : '') + random();
    const verifier = random();
    // Vercel may parse cookies before Express, leaving JSON cookies as strings.
    res.cookie('oauth_flow', state + '.' + verifier, { ...cookie, maxAge: 600000 });
    const query = new URLSearchParams({
        ...params, state, scope: provider.scope, response_type: 'code',
        code_challenge_method: 'S256',
        code_challenge: createHash('sha256').update(verifier).digest('base64url')
    });
    res.redirect(provider.authorize + '?' + query);
});

router.get('/:provider/callback', async (req, res) => {
    const { frontend, provider, secret, params, cookie, fail } = res.locals;
    const flow = req.cookies?.oauth_flow;
    if (typeof flow !== 'string' || !/^(?:reset-)?[\w-]{43}\.[\w-]{43}$/.test(flow)) return fail('expired');
    const [state, verifier] = flow.split('.');
    if (state !== req.query.state) return fail('expired');
    res.clearCookie('oauth_flow', cookie);
    if (typeof req.query.code !== 'string') return fail('cancelled');
    try {
        const result = await request(provider.token, {
            method: 'POST',
            body: new URLSearchParams({
                ...params, client_secret: secret, code: req.query.code,
                grant_type: 'authorization_code', code_verifier: verifier
            })
        });
        if (!result.access_token) return fail('failed');
        const { id, email, hostedDomain } = await identity(result.access_token);
        if (!id || !email) return fail('email');
        if (state.startsWith('reset-')) {
            // Google may have verified a third-party mailbox only at signup.
            const normalized = email.trim().toLowerCase();
            const retry = frontend + '/forgot-password?error=google';
            if (!normalized.endsWith('@gmail.com') && !hostedDomain) return res.redirect(retry);
            const recovery = await createResetLink(normalized, 'google');
            return res.redirect(recovery?.link || retry);
        }
        const oauthId = req.params.provider + ':' + id;
        let user = await User.findOne({ oauthId });
        if (!user) {
            // Password accounts have no verified email. Never merge by email alone.
            const normalized = email.trim().toLowerCase();
            if (await User.exists({ email: normalized }).collation({ locale: 'en', strength: 2 })) {
                return fail('existing');
            }
            user = await User.create({
                oauthId, email: normalized,
                username: normalized.split('@')[0] + '-' + randomBytes(4).toString('hex')
            });
        }
        const token = jwt.sign({ id: user._id, username: user.username, sessionVersion: user.sessionVersion }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.cookie('token', token, { ...tokenCookieOptions(req), maxAge: 86400000 });
        return res.redirect(frontend + '/dashboard');
    } catch (error) {
        return fail(error.code === 11000 ? 'existing' : 'failed');
    }
});

module.exports = router;
