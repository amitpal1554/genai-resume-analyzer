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

## Password recovery

Open **Forgot password?** on the sign-in form. For a password account registered with Gmail or Google Workspace, choose **Verify with Google** and select the matching address. This uses the existing Google callback. Accounts created with **Continue with Google** should keep using that sign-in button.

To offer email links for all password accounts, configure your own trusted SMTP relay in `Backend/.env` or the deployment's backend environment. The relay handles recipient addresses and one-time links. Keep these credentials server-side.

```dotenv
RESET_SMTP_HOST=
RESET_SMTP_PORT=465
RESET_SMTP_USER=
RESET_SMTP_PASS=
RESET_SMTP_FROM=
```

Use port 465 for implicit TLS or 587 for STARTTLS. Set `RESET_SMTP_FROM` to a sender approved by the relay. Set `FRONTEND_ORIGIN` to your public HTTPS frontend origin in production. Restart the backend or redeploy after changing settings.

The email form appears when the relay settings are present. Test delivery with an account you control. Request a link using the registered email, choose a new password, then sign in. Links expire after 15 minutes. A newer link replaces the previous link. Email requests for one account are limited to one per minute. A successful reset invalidates earlier sessions.

## Vercel

Deploy the repository root as one project with the Other preset. Leave VITE_API_URL unset. The root vercel.json builds Frontend/dist and routes /api to Express.

Configure MONGO_URI, JWT_SECRET, GOOGLE_GENAI_API_KEY, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the production environment. Never upload Backend/.env. Allow the deployment's outbound connection in Atlas.

Register https://YOUR-PRODUCTION-DOMAIN/api/auth/oauth/google/callback in Google Cloud. The server defaults to VERCEL_PROJECT_PRODUCTION_URL. For a custom domain, set FRONTEND_ORIGIN and OAUTH_ORIGIN to the same HTTPS origin without a trailing slash, then redeploy.
