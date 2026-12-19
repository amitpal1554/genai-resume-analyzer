# Google sign-in

Use Node 20.19+ and open http://localhost:5173. Vite proxies /api to the backend on port 3001.

1. In [Google Cloud](https://console.cloud.google.com/auth/clients), configure the consent screen and create a Web application client. Add the exact authorized redirect URI `http://localhost:5173/api/auth/oauth/google/callback`. Add test users if the consent screen requires them.
2. Fill these values in Backend/.env. Keep the existing JWT_SECRET and MONGO_URI. Keep secrets out of Git and VITE variables.

```dotenv
FRONTEND_ORIGIN=http://localhost:5173
OAUTH_ORIGIN=http://localhost:5173
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

3. Restart the backend and try Google with a verified email. First login creates an account. Existing accounts must use their original method. Check dashboard, refresh, logout and sign in again.

## Render

Use production credentials and HTTPS URLs without trailing slashes. Set FRONTEND_ORIGIN to the frontend URL. Set OAUTH_ORIGIN to the public API origin used by the browser (VITE_API_URL) and replace localhost origins in the Google callback accordingly. Prefer a same-origin /api proxy or same-site custom domains to avoid third-party cookie blocking. With a same-origin proxy set both origins and VITE_API_URL to the frontend origin and forward /api before the SPA fallback.
