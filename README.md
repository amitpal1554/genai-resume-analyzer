# GenAI Resume Analyzer

Compare a text-based PDF resume with a job description, inspect missing keywords and rehearse interview answers in English or Hindi. The first match score comes from a deterministic skill dictionary. Gemini handles optional coaching and resume rewriting.

**[Live application](https://genai-resume-analyzer-ap.vercel.app/)** · **[Project report (PDF)](output/pdf/GenAI-Resume-Analyzer-Report.pdf)** · **[Technical report (Markdown)](docs/PROJECT_REPORT.md)** · **[Diagram gallery](docs/diagrams/)**

## What you can do

| Workflow | What happens | Gemini |
| --- | --- | --- |
| Explore | Change sample roles, browse practice questions and preview a three-day plan before signing in. | No |
| Sign in | Register with email and password or continue with Google. | No |
| Analyze a resume | Upload one PDF under 3 MB, paste a job description and optionally add context. Save a match estimate and keyword gaps. | No |
| Prepare | Start with local prompts or generate technical and behavioral questions, sample answers and a study plan. | On request |
| Practice | Rehearse saved questions or run a five-question mock session in text, voice or video + voice mode. | Guided mode uses no Gemini |
| Get feedback | Review your transcript, basic guided checks or AI feedback and your ten most recent saved sessions. | AI mode only |
| Export | Generate a tailored resume and download it as an A4 PDF. Check the result before sending it to an employer. | Yes |

### How to read a score

For a role asking for **React, CSS, HTML, TypeScript and Git**, a resume mentioning all except TypeScript scores **4 / 5 = 80%**. Repeated terms count once. No recognized requirements yields **no score**. This estimate measures keyword coverage and cannot predict an employer's ATS decision.

## Architecture

![React and Express architecture with MongoDB, OAuth, Gemini and the browser media layer](docs/diagrams/architecture.png)

| Layer | Implementation |
| --- | --- |
| Browser | React 19, Vite 8, React Router, TanStack Query, Axios, SCSS, Lucide |
| Server | Node.js, Express 5, JWT cookies, bcrypt, Google OAuth with PKCE, Zod |
| Data | MongoDB via Mongoose, user-scoped reports and mock sessions |
| Documents | Multer in memory, pdf-parse, Puppeteer and Chromium |
| Interview | Browser speech synthesis, speech recognition, camera preview and server-side Google Gen AI SDK |
| Hosting | One Vercel project for the static SPA and the Express function under `/api` |

## Local setup

Use **Node.js 22.17+ in the 22.x line or Node.js 24.x**, npm, and MongoDB locally or on Atlas. An internet connection is needed to install packages and use Google integrations. No local language model or WebGPU setup is required.

```bash
git clone https://github.com/amitpal1554/genai-resume-analyzer.git
cd genai-resume-analyzer
npm ci --prefix Backend
npm ci --prefix Frontend
```

For local PDF export, allow Puppeteer to install its browser. The root package alone does not install the two applications.

### 1. Configure the backend

Create `Backend/.env`. Replace the placeholders. Keep this file out of version control.

```dotenv
PORT=3001
MONGO_URI=mongodb://127.0.0.1:27017/genai_resume
JWT_SECRET=replace_with_a_random_secret
GOOGLE_GENAI_API_KEY=replace_with_your_gemini_key
FRONTEND_ORIGIN=http://localhost:5173
OAUTH_ORIGIN=http://localhost:5173
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

- Generate a signing secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
- For Atlas, use a database user with access to the selected database. Include the database name in the URI and configure network access for your environment.
- Supply a Gemini key for AI features. The PDF service constructs a Google client when the backend loads. Use a configured key for the standard setup even if you plan to start with guided practice.
- Google login requires a web OAuth client. Register `http://localhost:5173/api/auth/oauth/google/callback` exactly. See [Google OAuth setup](Backend/OAUTH.md).
- Leave `VITE_API_URL` unset for the default Vite proxy and same-origin production deployment. Never put credentials in a `VITE_` variable.

### 2. Start both applications

Run these commands in separate terminals **from the repository root**.

```bash
npm start --prefix Backend
```

```bash
npm run dev --prefix Frontend
```

Open **[localhost:5173](http://localhost:5173)**. Vite forwards `/api` to `http://127.0.0.1:3001`. If the backend port changes, set `API_PROXY_TARGET` in the Vite process environment. The backend waits for MongoDB before listening.

### 3. Try a complete workflow

1. Register or sign in. Open **New analysis**.
2. Select a PDF containing selectable text. Add the role requirements, then choose **Generate analysis**.
3. Read the gap list and open **Interview questions** or **Preparation plan**. Choose **Generate with Gemini** only when you want the AI version.
4. Open **AI interview**, choose a language and mode, then select **Free guided practice** or **Start AI interview**. Guided practice requires a role only.
5. For voice answers, start the mic, speak, stop the mic and review the transcript before moving on. The two-minute timer is advisory. Finish all five rounds to save a session.

## Checks

```bash
node --test Backend/test/*.test.js
npm run lint --prefix Frontend
npm run build --prefix Frontend
```

The Node tests cover OAuth with simulated providers, PDF extraction and Gemini endpoint safeguards. They do not require live user records. See the [verification matrix](docs/PROJECT_REPORT.md#verification-and-results) for manual checks and limits of coverage.

## Deploy on Vercel

1. Import the repository **root** using the Other preset. Keep [vercel.json](vercel.json) in control of dependency installation, build output and rewrites.
2. Set `MONGO_URI`, `JWT_SECRET`, `GOOGLE_GENAI_API_KEY`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the production environment. Use separate credentials for development.
3. Allow the deployment to connect to MongoDB. Register the production Google redirect URI. For this deployment it is `https://genai-resume-analyzer-ap.vercel.app/api/auth/oauth/google/callback`.
4. For a custom domain, set `FRONTEND_ORIGIN` and `OAUTH_ORIGIN` to that HTTPS origin without a trailing slash. Redeploy after environment changes.
5. Verify a direct refresh on `/dashboard`, signed-out `GET /api/auth/get-me` (401 JSON), login and a sample upload. The function uses [api/index.js](api/index.js) and shares a database connection across warm requests.

## Privacy and limitations

- Reports retain extracted resume text and job context. The upload path processes the PDF in memory. Finished mock interviews save text answers and feedback.
- Camera preview stays on the device. Browser speech recognition may use an external speech service. Typing remains available when permissions or speech support are missing.
- AI requests send selected text to Google. Resume export sends the stored resume and job context. Provider quotas and billing are independent of hosting. Guided practice does not call Gemini.
- Image-only scans need OCR first. Use an unlocked PDF. Review generated answers and resumes for inaccuracies.

## Repository map

| Path | Responsibility |
| --- | --- |
| [Frontend/src/features](Frontend/src/features/) | Public page, authentication, dashboard, interview and report UI |
| [Backend/src/routes](Backend/src/routes/) | Authentication and protected interview routes |
| [Backend/src/controllers](Backend/src/controllers/) | Request validation, ownership checks and persistence |
| [Backend/src/services](Backend/src/services/) | Keyword matching, document extraction, coaching and PDF rendering |
| [Backend/src/models](Backend/src/models/) | MongoDB schemas and indexes |
| [Backend/test](Backend/test/) | Node test suites |
| [docs](docs/) | System design, DFDs, use cases, database model and API reference |

**Author** · Amit Pal
