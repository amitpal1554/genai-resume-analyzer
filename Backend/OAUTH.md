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

## Vercel

Deploy the repository root as one project with the Other preset. Leave VITE_API_URL unset. The root vercel.json builds Frontend/dist and routes /api to Express.

Configure MONGO_URI, JWT_SECRET, GOOGLE_GENAI_API_KEY, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the production environment. Never upload Backend/.env. Allow the deployment's outbound connection in Atlas.

Register https://YOUR-PRODUCTION-DOMAIN/api/auth/oauth/google/callback in Google Cloud. The server defaults to VERCEL_PROJECT_PRODUCTION_URL. For a custom domain, set FRONTEND_ORIGIN and OAUTH_ORIGIN to the same HTTPS origin without a trailing slash, then redeploy.
