const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../src/models/user.model');
const Blacklist = require('../src/models/blacklist.model');
const { hashToken } = require('../src/services/password-reset');

test('password recovery with a simulated database, mail relay and Google account', async t => {
    const app = express();
    app.use(express.json(), require('cookie-parser')(), require('../src/routes/auth.routes'));
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => server.close());
    const origin = 'http://127.0.0.1:' + server.address().port;
    Object.assign(process.env, {
        JWT_SECRET: 'test', FRONTEND_ORIGIN: origin, OAUTH_ORIGIN: origin,
        GOOGLE_CLIENT_ID: 'test', GOOGLE_CLIENT_SECRET: 'test', RESET_SMTP_HOST: ''
    });
    const request = (path, body, cookie = '') => fetch(origin + path, {
        method: body ? 'POST' : 'GET', redirect: 'manual',
        headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify(body)
    });
    const user = new User({ email: 'test@gmail.com', username: 'tester', password: await bcrypt.hash('original', 4) });
    const matches = filter => filter.resetTokenHash === user.resetTokenHash &&
        user.resetExpiresAt > filter.resetExpiresAt.$gt;
    t.mock.method(User, 'findOneAndUpdate', async (filter, update) => {
        assert.deepEqual(filter.oauthId, { $exists: false });
        assert.deepEqual(filter.password, { $type: 'string' });
        if (filter.email !== user.email || (filter.$or && user.resetEmailSentAt > filter.$or[1].resetEmailSentAt.$lte)) return null;
        Object.assign(user, update.$set);
        return user;
    });
    t.mock.method(User, 'exists', async filter => matches(filter));
    t.mock.method(User, 'updateOne', async (filter, update) => {
        if (!matches(filter)) return { modifiedCount: 0 };
        Object.assign(user, update.$set);
        user.sessionVersion += update.$inc.sessionVersion;
        for (const key of Object.keys(update.$unset)) user[key] = undefined;
        return { modifiedCount: 1 };
    });
    t.mock.method(User, 'findById', async () => user);
    t.mock.method(User, 'findOne', ({ email }, projection) => {
        if (projection === 'email') return { collation: async () => user.email.toLowerCase() === email ? user : null };
        return Promise.resolve(email === user.email ? user : null);
    });
    t.mock.method(Blacklist, 'findOne', async () => null);
    const outbox = [];
    t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async mail => outbox.push(mail) }));
    const email = user.email;
    const forgot = email => request('/forgot-password', { email });
    const reset = (token, password = 'new-password') => request('/reset-password', { token, password });
    const session = 'token=' + jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    assert.equal((await request('/get-me', undefined, session)).status, 200);
    assert.deepEqual(await (await request('/password-recovery-options')).json(), { email: false, google: true });
    assert.equal((await forgot(email)).status, 503);
    Object.assign(process.env, {
        RESET_SMTP_HOST: 'test.invalid', RESET_SMTP_FROM: 'test@example.org',
        RESET_SMTP_USER: 'mock', RESET_SMTP_PASS: 'mock'
    });
    assert.equal((await forgot({})).status, 400);
    const replies = await Promise.all([email, email, 'unknown@example.org'].map(address => forgot(address).then(r => r.text())));
    assert.equal(new Set(replies).size, 1);
    assert.equal(outbox.length, 1);
    assert.equal(outbox[0].to, email);
    const link = new URL(outbox[0].text.split('\n')[2]);
    assert.equal(link.origin, origin);
    assert.equal(link.pathname, '/reset-password');
    const token = link.hash.slice(1);
    assert.equal(hashToken(token), user.resetTokenHash);
    assert.ok(!replies[0].includes(token));
    assert.equal((await reset(token, 'short')).status, 400);
    assert.equal((await reset('x'.repeat(43))).status, 400);
    const expiry = user.resetExpiresAt;
    user.resetExpiresAt = new Date(0);
    assert.equal((await reset(token)).status, 400);
    user.resetExpiresAt = expiry;
    const races = await Promise.all([reset(token), reset(token)]);
    assert.deepEqual(races.map(r => r.status).sort(), [200, 400]);
    assert.equal((await reset(token)).status, 400);
    assert.equal((await request('/get-me', undefined, session)).status, 401);
    assert.equal((await request('/login', { email, password: 'original' })).status, 400);
    const login = await request('/login', { email, password: 'new-password' });
    assert.equal(login.status, 200);
    assert.equal((await request('/get-me', undefined, login.headers.get('set-cookie').split(';')[0])).status, 200);

    const original = global.fetch;
    let providerEmail = 'other@example.org';
    t.mock.method(global, 'fetch', (url, options) => {
        if (url.startsWith(origin + '/')) return original(url, options);
        if (url.endsWith('/token')) return Response.json({ access_token: 'mock' });
        return Response.json({ sub: '123', email_verified: true, email: providerEmail });
    });
    async function googleRecovery() {
        const start = await request('/oauth/google?recover=password');
        const state = new URL(start.headers.get('location')).searchParams.get('state');
        const cookie = start.headers.get('set-cookie').split(';')[0];
        const callback = await request('/oauth/google/callback?code=mock&state=' + state, undefined, cookie);
        assert.doesNotMatch(callback.headers.get('set-cookie'), /\btoken=/);
        return new URL(callback.headers.get('location'));
    }
    assert.equal((await googleRecovery()).pathname, '/forgot-password');
    user.email = 'Test@gmail.com';
    providerEmail = email;
    const verified = await googleRecovery();
    assert.equal(verified.pathname, '/reset-password');
    assert.equal((await reset(verified.hash.slice(1), 'another-password')).status, 200);
    assert.equal(outbox.length, 1);
});
