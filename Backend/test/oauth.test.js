const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const User = require('../src/models/user.model');
const jwt = require('jsonwebtoken');

test('OAuth routes with simulated providers and database', async t => {
    const app = express();
    // Simulate Vercel supplying string cookies before cookie-parser runs.
    app.use((req, res, next) => {
        if (req.headers.cookie) req.cookies = { oauth_flow: decodeURIComponent(req.headers.cookie.split('=')[1]) };
        next();
    });
    app.use(require('cookie-parser')());
    app.use('/api/auth/oauth', require('../src/routes/oauth.routes'));
    const server = app.listen(0, '127.0.0.1');
    await require('node:events').once(server, 'listening');
    t.after(() => server.close());
    const base = 'http://127.0.0.1:' + server.address().port;
    const get = (path, cookie = '') => fetch(base + path, { redirect: 'manual', headers: { cookie } });
    Object.assign(process.env, { JWT_SECRET: 'test', FRONTEND_ORIGIN: base, OAUTH_ORIGIN: base });
    const original = global.fetch;
    let verified = true;
    let existing = false;
    t.mock.method(global, 'fetch', (url, options) => {
        if (url.startsWith(base + '/')) return original(url, options);
        if (url.endsWith('/token')) return Response.json({ access_token: 'mock' });
        return Response.json({ id: 1, sub: '1', email_verified: verified, email: 'test@example.org' });
    });
    const users = new Map();
    t.mock.method(User, 'findOne', async ({ oauthId }) => users.get(oauthId));
    t.mock.method(User, 'exists', () => ({ collation: async () => existing }));
    t.mock.method(User, 'create', async data => {
        const user = new User(data);
        await user.validate();
        users.set(data.oauthId, user);
        return user;
    });
    assert.equal((await get('/api/auth/oauth/github')).status, 404);
    const provider = 'google';
    const path = '/api/auth/oauth/' + provider;
    const prefix = provider.toUpperCase();
    process.env[prefix + '_CLIENT_ID'] = 'test';
    process.env[prefix + '_CLIENT_SECRET'] = 'secret';
    const start = await get(path);
    const params = new URL(start.headers.get('location')).searchParams;
    assert.equal(params.get('redirect_uri'), base + path + '/callback');
    const cookie = start.headers.get('set-cookie').split(';')[0];
    const callback = path + '/callback?code=test&state=' + params.get('state');
    const location = response => response.headers.get('location');
    assert.match(location(await get(callback)), /oauth=expired/);
    assert.match(location(await get(callback + 'wrong', cookie)), /oauth=expired/);
    assert.match(location(await get(callback.replace('code=test', 'error=access_denied'), cookie)), /oauth=cancelled/);
    verified = false;
    assert.match(location(await get(callback, cookie)), /oauth=email/);
    verified = true;
    existing = true;
    assert.match(location(await get(callback, cookie)), /oauth=existing/);
    existing = false;
    for (let i = 0; i < 2; i++) {
        const response = await get(callback, cookie);
        assert.equal(location(response), base + '/dashboard');
        const token = response.headers.get('set-cookie').match(/token=([^;]+)/)[1];
        assert.equal(jwt.verify(token, 'test').id, users.get(provider + ':1').id);
    }
});
