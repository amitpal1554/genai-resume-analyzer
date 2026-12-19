# GenAI Resume Analyzer

**Project report** · Amit Pal · 20 December 2026

[Printable report](../output/pdf/GenAI-Resume-Analyzer-Report.pdf) · [Setup and quick start](../README.md) · [Live application](https://genai-resume-analyzer-ap.vercel.app/)

## Contents

1. [Executive summary](#executive-summary)
2. [Requirements and scope](#requirements-and-scope)
3. [System architecture](#system-architecture)
4. [Use case diagram](#use-case-diagram)
5. [Context DFD](#context-dfd)
6. [Level 1 DFD](#level-1-dfd)
7. [Level 2 DFD for resume analysis](#level-2-dfd-for-resume-analysis)
8. [Data model and relationships](#data-model-and-relationships)
9. [Data dictionary](#data-dictionary)
10. [Authentication and session lifecycle](#authentication-and-session-lifecycle)
11. [Google sign-in sequence](#google-sign-in-sequence)
12. [Interface and navigation](#interface-and-navigation)
13. [PDF extraction and matching](#pdf-extraction-and-matching)
14. [Report generation and export](#report-generation-and-export)
15. [Report sequence](#report-sequence)
16. [Mock interview activity](#mock-interview-activity)
17. [Voice, video and feedback](#voice,-video-and-feedback)
18. [Gemini integration and cost](#gemini-integration-and-cost)
19. [API reference for identity and reports](#api-reference-for-identity-and-reports)
20. [API reference for practice](#api-reference-for-practice)
21. [Deployment architecture](#deployment-architecture)
22. [Configuration and operations](#configuration-and-operations)
23. [Privacy, controls and limitations](#privacy,-controls-and-limitations)
24. [Verification and results](#verification-and-results)
25. [Manual acceptance plan](#manual-acceptance-plan)
26. [Troubleshooting and future work](#troubleshooting-and-future-work)
27. [Source guide and glossary](#source-guide-and-glossary)

## Executive summary

GenAI Resume Analyzer helps a candidate answer three questions before applying for a job. Which requirements does my resume mention? Which gaps should I investigate? How can I explain my work in an interview?

The candidate signs in, uploads a text-based PDF and provides a job description. Express extracts the text, compares it with recognized skills and stores a report. The result is reproducible for the same inputs and dictionary. The candidate can then request Gemini coaching or rehearse with fixed questions.

### A concrete example

A frontend vacancy asks for React, HTML, CSS, Git and TypeScript. A resume mentions the first four. The report displays 80% coverage and flags TypeScript. A useful next step is to check whether a real project demonstrates that skill. Adding an unsupported claim would make the resume less reliable.

### What the project delivers

| Area | Outcome |
| --- | --- |
| Evidence | A score with a defined denominator, recognizable gaps and a saved report. |
| Preparation | Starter exercises, optional generated questions and a short study plan. |
| Rehearsal | English or Hindi, five rounds, keyboard or speech input and an optional local camera preview. |
| Review | A text recap, guided checks or AI coaching, recent sessions and a tailored resume export. |

### Scope and interpretation

This is a candidate preparation tool. Its score does not certify proficiency, rank applicants, predict selection or reproduce an employer's proprietary screening algorithm. The camera helps the candidate rehearse. The application does not analyze faces, eye contact, accents or emotions.

## Requirements and scope

### Problem and objectives

Applicants often read a vacancy, edit a PDF and practice interview questions in separate tools. Keeping the job description, extracted resume and exercises together lets a candidate trace each suggested improvement back to a target role.

| ID | Functional requirement | Acceptance condition |
| --- | --- | --- |
| F01 | Explore before login | Change a sample role or interview question without creating a record. |
| F02 | Maintain identity | Email and Google users can sign in, reload a protected route and sign out. |
| F03 | Compare a resume | A valid PDF and job description produce an owned report with coverage and missing terms. |
| F04 | Prepare for a role | A saved report opens starter prompts, optional generated questions and a plan. |
| F05 | Rehearse answers | The candidate can use guided or AI practice and answer by text or supported speech input. |
| F06 | Review progress | Completing five rounds produces a recap. A retry with the same run ID avoids a duplicate. |
| F07 | Export a resume | An owner can request a newly composed PDF using stored context. |

### Quality requirements

- Ownership. The server derives the user from a verified session. Private queries filter by that user.
- Responsiveness. Returning to a recent report can reuse in-memory data. A hard reload rechecks identity.
- Accessibility. Forms have labels, keyboard controls and status messages. Voice input remains optional. These features have not been independently audited for WCAG conformance.
- Cost control. The first comparison and guided practice avoid Gemini. Hosting, storage and optional provider usage have separate limits.
- Recovery. A failed AI call offers a retry or guided alternative where applicable. Saving a completed session can be retried.

## System architecture

![System architecture](diagrams/architecture.png)

### Responsibilities

React renders the public site, protected dashboard and practice tools. Axios submits credentials with API requests. TanStack Query holds recently retrieved reports and sessions in memory. Browser APIs handle speech and the camera.

Express authenticates the request and enforces record ownership. Controllers choose a service, validate data and serialize results. Mongoose reads and writes MongoDB. The keyword matcher and PDF reader run in Node.js. The browser receives results without receiving the Gemini key.

### Two execution environments

Local development runs Vite and a listening Express server. Production sends static assets and API calls through one Vercel domain. Both paths reach Backend/src/app.js. The production function reuses its database connection promise while the instance is warm.

## Use case diagram

![Use case diagram](diagrams/use-cases.png)

### Actors and boundaries

A visitor explores samples or creates a session. A signed-in candidate owns the reports and mock sessions. Google Identity participates only in Google sign-in. Gemini participates in generated content and export. Browser services supply optional voice and camera capabilities.

### Preconditions and outcomes

- UC1 and UC2 cover entry. Exploring samples needs no account. Successful authentication sets a session cookie and opens the dashboard.
- UC3 and UC4 cover analysis. A readable PDF and role description create a report. Reviewing it can lead to optional coaching or export.
- UC5 and UC6 cover practice. Guided mode requires a role. AI mode also requires resume text. Finishing saves a recap. Ending early discards the current run.
- UC7 closes access by recording the current token in the blacklist and clearing its cookie. There is no separate administrator interface.

## Context DFD

![Level 0 data flow](diagrams/dfd-0.png)

### System boundary

The context diagram treats the web client and backend as one process. Each arrow names the information crossing its boundary. MongoDB is an internal store and appears in the next diagram. The microphone and camera belong to the candidate's browser environment.

### Which data leaves the application?

| Action | Information exchanged |
| --- | --- |
| Google sign-in | Browser authorization, callback code and state, token exchange and verified identity. |
| Keyword matching | PDF and job text go to the application server. The matcher makes no Gemini request. |
| AI assistance | Selected resume, role and answer text goes to Gemini. Resume rewriting uses the full stored resume context. |
| Speech and camera | Browser speech services may process audio externally. The application stores text answers and keeps video local. |

## Level 1 DFD

![Level 1 processes and data stores](diagrams/dfd-1.png)

### Reading the flows

The candidate appears more than once to keep the diagram legible. Each instance represents the same external actor. The services on the right show the main stores or integrations used by each process. Every protected process first uses identity verification and the token blacklist.

- P1 resolves the candidate identity. D1 stores user accounts. D2 stores revoked tokens.
- P2 checks the PDF, calculates coverage and writes the initial report to D3.
- P3 reads owned reports. Optional AI details return through the browser for a separate validated save. Export returns PDF bytes.
- P4 handles a standalone resume or a saved report, questions, answers, feedback and session history. D4 holds completed text sessions.

## Level 2 DFD for resume analysis

![Decomposition of process P2](diagrams/dfd-2.png)

### Input and output contract

A signed-in candidate submits multipart fields named resume, jobDescription and selfDescription. The first two are required. The optional description is stored for context. Only the PDF text and job description feed the initial score.

### Failure paths

The API checks the upload and job description before persistence. Missing input yields a validation error. Unreadable text, a locked file or an invalid document can produce 422. A parser failure can produce 500. None of these branches should create a successful report.

The separate parse-resume endpoint uses the extraction stage only. It returns text for a standalone mock interview without creating a new analysis report.

## Data model and relationships

![Entity relationship model](diagrams/data-model.png)

### Relationship rules

One user can own many reports and many mock sessions. The user identifier links those collections. A session stores role, turns and feedback independently. The schema does not persist a direct foreign key from a session to an interview report.

Report questions, skill gaps and plan days are embedded arrays. Session turns and feedback are also embedded. A blacklist entry holds a token and timestamps without a user reference. The relation between issued tokens and users is carried in the signed JWT claims.

### Persistence semantics

The session index on user and runId supports idempotent saving. Email and username must be unique. The sparse unique OAuth identifier allows password-only accounts to omit it. MongoDB application references do not provide relational cascade deletion.

## Data dictionary

| Document or field | Type and meaning |
| --- | --- |
| users | Username and email are required and unique. Password is a bcrypt hash for a local account. A Google account uses a sparse unique oauthId. |
| InterviewReportModel | User ObjectId, role title, job description, extracted resume, optional self-description, creation and update timestamps. |
| matchScore, scoreSource | Nullable 0 to 100 percentage and the keyword marker. Optional technical and behavioral scores exist in the schema but are not populated by the initial matcher. |
| skillGaps | Embedded skill and severity. The keyword flow stores med. The interface interprets this as a missing term. |
| technicalQuestions, behavioralQuestions | Each element stores question, intention and model answer. Generated content is saved on demand. |
| preparationPlan | Embedded day number, focus, tasks and resource strings. The standard generated path targets three days. |
| MockInterviewSession | Owner, UUID runId, role, mode, turns, optional feedback and timestamps. Mode is ai or practice. Text, voice and video are UI choices. |
| turns, feedback | Each turn contains question and answer. Feedback contains strengths, improvements and nextStep. |
| blacklistTokens | Revoked token and timestamps. The current schema has no automatic expiry index. |

### Example of a saved result

A report for Frontend Engineer may hold matchScore 80, scoreSource keyword and a single TypeScript gap. Questions and plan arrays can be empty until the user requests them. An empty question list is a valid initial state.

### Data excluded from these collections

The models contain no upload file buffer, camera recording or audio field. Typed answers and browser transcripts can still contain personal information. A generated PDF is returned as an attachment and has no dedicated collection.

## Authentication and session lifecycle

### Password path

Registration requires username, email and password. The controller checks whether the username or email is already in use, hashes the password using bcrypt with cost 10, creates the user and returns the public user fields. Login looks up the email and compares the submitted password with the hash. A Google-only record has no local password to compare.

### Google path

1. Express selects the configured Google client and callback origin. It generates random state and a PKCE verifier, then derives an S256 challenge.
2. The browser receives an HttpOnly flow cookie limited to the callback path. It expires after ten minutes. Google receives the challenge and identity scopes.
3. The callback verifies the cookie format and state before exchanging the authorization code. It fetches the profile and requires a verified email.
4. The backend resolves the Google subject using oauthId. For a new subject, a conflicting email requires the original login method. Otherwise the server creates a user and issues a session.

### Protected requests

Both login methods issue a one-day JWT containing the account ID and username. The token travels in an HttpOnly cookie. The middleware also accepts a bearer token, checks the blacklist, verifies the signature and attaches the decoded identity to the request. The server filters private reads by this identity.

### Expiry and logout

An absent or revoked token returns 401. The current middleware returns 400 for failed JWT verification. Logout records an available cookie token in the blacklist and clears the cookie. React clears the account state. A fresh page request calls get-me before rendering private data.

## Google sign-in sequence

![OAuth authorization sequence](diagrams/oauth.png)

### Callback configuration

Development uses http://localhost:5173/api/auth/oauth/google/callback through Vite. Production uses https://genai-resume-analyzer-ap.vercel.app/api/auth/oauth/google/callback. Register each exact URI with the corresponding Google web client. A different host can prevent the original browser cookie from accompanying the callback.

### Troubleshooting

An expired flow means that the callback could not validate the original state. Restart sign-in from one tab and the same origin. A cancelled flow returns to login. A setup error indicates missing provider configuration. Existing-account errors protect accounts from automatic linking by email alone.

## Interface and navigation

### Before sign-in

The public page contains the login or registration form, dark mode, an interactive role comparison, sample questions and a preview plan. Samples use static data and do not upload a resume or spend Gemini quota. The Google button is below email sign-in.

### Workspace routes

| Address | Behavior |
| --- | --- |
| / and /login | Public page with sign-in form. |
| /register | Registration form and Google entry point. |
| /dashboard | Latest analysis, recent report summaries and skill gaps for the latest report. |
| /dashboard#dashboard-reports | Scrolls to the report list once available. |
| /dashboard?view=analysis | New analysis form with PDF, job description and optional context. |
| /dashboard?view=report&report=ID | Opens the owned report and its detail tabs. |
| /dashboard?view=practice&report=ID | Rehearses the questions saved in a report. |
| /dashboard?view=mock | Starts standalone practice. The optional report parameter supplies a saved resume. |

### Loading and navigation

A keyed workspace creates a query client for each login identity. Reports, report details and session history use separate keys. Data is fresh for 60 seconds. Returning to a cached view can render immediately. A hard refresh resets memory and displays an empty workspace preview during session verification.

The dashboard remembers scroll positions by navigation entry. A newly generated report seeds its detail cache. Saving AI sections updates the cached report. Legacy report links redirect into the dashboard query format.

## PDF extraction and matching

### From file to text

The upload control accepts one nonempty PDF smaller than 3,145,728 bytes. The server applies a 3 MiB Multer limit in memory. The parser loads its worker from bundled data, disables evaluation and destroys the parser after extraction. Page counter text is removed and surrounding whitespace is trimmed.

The reader requires at least 15 readable characters and keeps the first 30,000. The job description accepts 1 to 5,000 trimmed characters. Optional context accepts up to 6,000. The first nonempty job line becomes the report title when at most 85 characters long. Otherwise the title defaults to Resume analysis.

### Matching algorithm

1. Check each curated skill pattern against the job description. Count each recognized skill once.
2. Check those patterns against extracted resume text. Record the missing skills.
3. Calculate round(100 x matched / recognized) when at least one skill is recognized. Otherwise store null.
4. Store up to ten missing terms. All missing terms count against coverage even when only ten are returned.

| Job terms | Resume terms | Result |
| --- | --- | --- |
| React, CSS, HTML, TypeScript, Git | React, CSS, HTML, Git | 80%, TypeScript missing |
| CSS, CSS, TypeScript | CSS, TypeScript | 100%, repetition adds no weight |
| React, JavaScript | Neither recognized term | 0%, two gaps |
| UI role | HTML, CSS | No score, no recognized requirement |

### Interpretation limits

Patterns recognize selected variants, such as HTML5 and CSS3. An abbreviation such as JS may be missed. A mention can match even if its surrounding sentence denies experience. The calculation ignores proficiency, duration, importance, optional requirements and semantic similarity.

## Report generation and export

### First view

The dashboard requests summaries sorted by creation date. The list projection excludes the resume, job text, self-description and large arrays. Details are fetched by ID and user. The report view normalizes fields and exposes skill gaps, questions and preparation tabs.

### On-demand enrichment

Starter questions and the practice plan use job vocabulary locally. Choosing Generate with Gemini submits a task and report ID. The server loads the owned report, reuses previously saved content if available, or asks the model for new content. The frontend then submits the returned section through PATCH.

The questions prompt requests two technical questions and one behavioral question. Each includes a purpose and a sample answer. The standard plan asks for three short tasks. Zod validates the normalized result before the controller fills an empty section. A later write to an already filled section returns the existing report.

### Two types of practice

Report practice steps through saved technical and behavioral questions. Answer drafts live in component state. The separate mock interview runs a five-turn session and persists a completed transcript. These flows have distinct storage behavior.

### Tailored resume PDF

The export controller loads the owned record and sends stored resume, job description and optional context to gemini-3-flash-preview. The service asks for JSON with an HTML field. Puppeteer renders it to A4 using Chromium. JavaScript is disabled and the renderer blocks requests except data URLs.

The attachment is a rewritten resume, not the original upload or a PDF of the match report. Review every claim before using it. This model is configured separately from the interview model, so its availability can differ.

## Report sequence

![Sequence for analysis and optional enrichment](diagrams/report-sequence.png)

### Two completion points

The first success is an HTTP 201 response with a persisted report. A candidate can immediately inspect the match and gaps. The initial path does not wait for a language model.

The second success is a saved set of questions or a saved plan. The generation response and the PATCH are separate operations. If generation succeeds but saving fails, reopening the report can still show an empty section. A retry should first check the latest report.

### Consistency

The controller checks both owner and report ID. Its update filter also checks whether the selected arrays are empty. This reduces accidental overwrites, although two simultaneous generation requests may still use provider quota before either save completes.

## Mock interview activity

![Mock interview activity diagram](diagrams/interview-flow.png)

### State transitions

A candidate selects text, voice or video + voice and chooses English or Hindi. Guided practice uses five fixed questions in the selected language. AI mode requires a role and resume text, either parsed from a standalone upload or loaded from a saved report.

The two-minute timer restarts for each question and pauses during requests. Reaching zero displays a reminder. Only the candidate submits an answer. A provider failure can switch the remaining flow to guided practice. End without saving cancels an unfinished session.

The final answer produces a recap. Saving is separate from displaying it. A failed save leaves the recap visible and offers a retry with the same run identifier.

## Voice, video and feedback

### Browser behavior

| Mode | Input, playback and fallback |
| --- | --- |
| Text | Read the question, type an answer and submit. No device access is required. |
| Voice | Speech synthesis reads the prompt. Start mic begins recognition. Stop mic makes the transcript editable before submission. |
| Video + voice | Adds a mirrored local video preview. Turning the camera off stops the stream. Voice and typing remain available. |

The app requests video with audio disabled. Speech recognition has its own start action. Starting the microphone cancels speech playback. Recognition combines interim results with text already present and enforces a 1,600-character cap. The Next button is disabled during dictation.

### Language and permissions

English and Hindi use en-IN and hi-IN. Voice availability depends on the browser and installed voices. Where supported, a matching voice reads the prompt. If no suitable voice exists, the question remains readable. A denied camera or unsupported speech API leaves a manual path.

The app does not upload a video stream. The browser's speech service may process audio remotely. The studio releases tracks and stops speech when the session closes or the component unmounts.

### How the recap works

Guided feedback counts answers containing digits and identifies the first answer below 20 words. It suggests one rehearsal exercise. These checks cannot determine factual correctness. Gemini feedback uses transcript excerpts and requests strengths, improvements and a next action. Both modes retain the final submitted text in a completed session.

## Gemini integration and cost

### Request boundaries

The frontend sends a named task to an authenticated route. The server selects the prompt. The model for interview tasks and report sections is gemini-3.1-flash-lite. The client never needs the provider key. No browser model download is part of this workflow.

| Task | Input selected by the server | Returned value |
| --- | --- | --- |
| questions | Owned report context and up to six gaps | Technical and behavioral arrays |
| plan | Owned report context and gaps | Normalized preparation days |
| question | Role, resume context and the last two turns | A single question ending in a question mark |
| feedback | Role and up to five turns | Strengths, improvements and next step |

### Context and validation

The report and question helpers limit context to 3,200 resume characters, 1,400 job characters, 400 optional context characters and a 160-character role when supplied. Follow-ups use up to 850 characters per recent answer. Feedback uses up to 420 per answer. Export is separate and sends the stored text.

The service strips JSON fences, parses model output, checks required fields and bounds generated strings. A malformed or repeated question can trigger one alternative prompt. Statements in uploaded documents are treated as untrusted evidence. Human review remains important.

### Budget and failure behavior

Five successful AI rounds plus feedback typically make six generation calls. Question retries and separate report or export actions can add more. Cached sections can avoid repeat calls. A 429 response indicates a usage limit. Guided practice and keyword matching avoid Gemini. Billing status and quotas must be checked on the actual provider project.

## API reference for identity and reports

All paths below are relative to the deployment origin. The web client uses credentials with Axios. POST bodies are JSON unless marked multipart. A protected route requires a valid session. No real identifiers or credentials are shown in these examples.

### Identity

| Method and route | Input and response |
| --- | --- |
| POST /api/auth/register | username, email, password. Returns 201, public user fields and a session cookie. |
| POST /api/auth/login | email, password. Returns 200 and a session cookie. Invalid credentials return 400. |
| GET /api/auth/oauth/google | Starts Google authorization. Redirects to login if setup is incomplete. |
| GET /api/auth/oauth/google/callback | Verifies state and code. Redirects to dashboard or login with an error reason. |
| GET /api/auth/get-me | Protected. Returns the signed-in user's id, username and email. |
| POST /api/auth/logout | Revokes the current cookie token if present, clears the cookie and returns 200. |

### Resume and report resources

| Method and route | Input and response |
| --- | --- |
| POST /api/interview | Multipart resume, jobDescription and optional selfDescription. Returns 201 with interviewReport. |
| GET /api/interview | Returns interviewReports, newest first. A new account receives an empty array. |
| GET /api/interview/report/:id | Returns one owned interviewReport. A valid but missing or unowned ID yields 404. |
| POST /api/interview/parse-resume | Multipart resume only. Returns extracted resume text without saving a report. |
| POST /api/interview/resume/pdf/:id | Reads an owned report and returns application/pdf with an attachment filename. |

## API reference for practice

### Generation and saving

| Method and route | Body and result |
| --- | --- |
| POST /api/interview/gemini | task = questions or plan and a 24-hex reportId, or task = question with candidate and turns, or task = feedback with role and turns. Returns result. |
| PATCH /api/interview/report/:id/:section | section = questions or plan. Validated body contains the appropriate arrays. Returns interviewReport. |
| GET /api/interview/mock-sessions | Returns sessions sorted newest first. At most ten are returned. |
| POST /api/interview/mock-sessions | runId, role, mode, turns and optional feedback. Returns the saved session. |

### Example request bodies

The following two independent JSON bodies illustrate a first question and an abbreviated session save. The normal interface completes five rounds. The API accepts one to five recorded turns.

```json
{
  "task": "question",
  "language": "en-IN",
  "candidate": {
    "role": "UI Developer",
    "resume": "Built a responsive CSS grid for a product catalog."
  },
  "turns": []
}
```

```json
{
  "runId": "eb2339f7-0a86-4bd0-98e3-184b673bc777",
  "role": "UI Developer",
  "mode": "practice",
  "turns": [
    { "question": "What did you own?", "answer": "I built the grid." }
  ]
}
```

Missing authentication can return 401. Unknown or unowned resources return 404. Invalid sections or sessions can return 422. The API can return 503 for an unavailable model or database. These codes vary by endpoint.

## Deployment architecture

![Local and production deployment](diagrams/deployment.png)

### Local development

Vite serves port 5173 and proxies API calls to 127.0.0.1:3001 by default. Backend/server.js loads dotenv, waits for Mongoose and then starts Express. API_PROXY_TARGET changes the proxy destination. PORT and BIND_HOST affect the local listener.

### Vercel production

The repository root supplies vercel.json. A production build installs frontend and backend dependencies, skips the normal Chromium download, runs the resume parser test and builds Frontend/dist. The function bundles serverless Chromium and native canvas files. Its configured maximum duration is 60 seconds.

API rewrites precede the SPA fallback. The explicit trailing-slash interview rule supports older clients. Opening a client-side dashboard route directly should return the SPA, while a protected API request without credentials should return a JSON authentication error.

## Configuration and operations

### Environment inventory

| Name | Purpose |
| --- | --- |
| MONGO_URI | Local MongoDB or Atlas connection string with the intended database name. Keep credentials in the backend environment. |
| JWT_SECRET | Random signing secret. Changing it invalidates earlier signed sessions. |
| GOOGLE_GENAI_API_KEY | Server credential for Gemini. The export service creates its client during module initialization. |
| GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET | Google OAuth web client credentials, distinct from the Gemini key. |
| FRONTEND_ORIGIN | Browser origin used for redirects. Set it explicitly for a custom domain. |
| OAUTH_ORIGIN | Origin used to build the exact OAuth callback. Defaults to the frontend origin. |
| VERCEL_PROJECT_PRODUCTION_URL | Production domain used when no explicit frontend origin is supplied. |
| VITE_API_URL | Optional browser-visible API origin. Leave unset when using the same-origin proxy or Vercel rewrites. |

### Release checklist

1. Install both lockfiles with npm ci. Run the three verification commands in README.md.
2. Set provider credentials in the deployment environment. Confirm MongoDB connectivity and register the exact Google callback.
3. Deploy from the repository root. Wait for the production alias to point to the ready build.
4. Check the landing page, direct dashboard refresh, signed-out API response, account login, sample report, mock session and export.
5. If a release fails, compare the affected route and function logs with the prior working deployment. Revert the deployment through the hosting platform when necessary.

Never commit .env, local Vercel metadata, API keys, real resumes or copied session cookies. The report uses synthetic examples.

## Privacy, controls and limitations

### Data handling

| Asset | Current behavior | Operational implication |
| --- | --- | --- |
| Resume and job text | Extracted text and context are stored with owned reports. | Use sample data in demonstrations and define retention periods. |
| Audio and camera | Local camera preview and browser-managed speech recognition. | Explain speech service behavior before dictation. Typing is available. |
| Interview transcript | Text turns and feedback are stored on completion. | Showing ten sessions is a display limit, not deletion of older records. |
| Authentication | Password hashes, OAuth subject IDs, short-lived flow state and a one-day session. | Protect secrets. Use HTTPS and review access to the database. |
| Generated output | PDF generation blocks page scripts and external page requests. | Treat generated claims as suggestions and inspect the attachment. |

### Current boundaries

Ownership filters are present on private report queries. The UI cache is scoped to the active account. The app currently has no dedicated end-user deletion workflow or automated retention policy for reports, sessions and token records. Local state disappears on a reload.

The keyword dictionary covers selected terms. It cannot reliably handle every role, synonym, scanned file or unusual layout. Speech accuracy depends on audio quality and language support. AI evaluations can be incomplete or wrong.

### Proposed improvements

Introduce deletion and retention controls with user confirmation, data minimization before model submission, per-user AI usage budgets and usage reporting. Add automated permission and cross-account tests before expanding access. These are recommendations, not deployed features.

## Verification and results

### Checks performed for this report

The following checks ran against the local working tree on 20 December 2026 with Node 22.23.1 and npm 10.9.8. The backend tests use Node's test runner. The matching examples were also executed directly against quickResumeMatch.

| Check | Observed outcome |
| --- | --- |
| Backend/test/oauth.test.js | Passed. Simulated provider and database, invalid state, cancellation, unverified email, conflict and session creation. |
| Backend/test/gemini.test.js | Passed. Rejects unknown tasks, scopes reports to the owner and handles a simulated quota error. |
| Backend/test/resume-text.test.js | Passed. Synthetic text extracted correctly, empty text handled and malformed data rejected. |
| Four matcher inputs | Passed. Returned 80, null, 0 and 100 respectively for the cases on the matching page. |
| Frontend production build | Passed. Vite built the static site from 1,961 modules. |
| Frontend lint | Passed. Oxlint returned exit code 0. |

### Repeat the checks

```bash
node --test Backend/test/*.test.js
npm run lint --prefix Frontend
npm run build --prefix Frontend
```

### What these tests establish

The three test files produced three passing subtests. The checks cover specific behavior and the build. They do not establish an accuracy percentage, a throughput guarantee, complete accessibility or full production readiness. The manual test matrix on the next page separates additional checks from recorded results.

## Manual acceptance plan

These are reproducible acceptance scenarios for future releases. The list is a test plan. It does not claim that all devices, providers or accounts were exercised during report preparation.

| Case | Action and expected result |
| --- | --- |
| M01 / F01 | Switch sample roles before login. The percentage and missing terms change together. Check keyboard focus and the mobile menu. |
| M02 / F02 | Register a fresh test account, reload, sign out and revisit a protected URL. The app routes back to sign-in. |
| M03 / F02 | Complete Google login, then cancel a separate attempt. Confirm the first reaches the dashboard and cancellation returns to login. |
| M04 / F03 | Upload a selectable PDF containing four of the five example skills. Expect 80% and a TypeScript gap. |
| M05 / F03 | Try an empty file, an image-only PDF, an encrypted PDF and an oversized file. Each should give a useful recovery message. |
| M06 / F04 | Generate questions, reload and reopen. The saved section should remain. Try a second test account to confirm owner isolation. |
| M07 / F05 | Finish guided text practice without a resume. Verify five submitted answers and a basic recap. |
| M08 / F05 | Try Hindi and English speech, turn off the camera and deny permissions. Confirm typing works and media stops on exit. |
| M09 / F06 | Retry a session save using the same runId. Verify that history contains one matching run. |
| M10 / F07 | Download a tailored resume. Open the PDF and inspect contact details, text selection, wrapping, page count and factual claims. |
| M11 / Quality | Navigate to a report and back, refresh a deep link, toggle dark mode and repeat on a narrow screen. |

## Troubleshooting and future work

### Common symptoms

| Symptom | First diagnostic step |
| --- | --- |
| Backend does not start | Verify MONGO_URI, network access and the database user's permissions. Check for a missing Gemini key during service initialization. |
| Google sign-in loops | Compare the registered callback with the actual origin and verify that login began on the same host. |
| Reports return HTML | Check API rewrite order, the SPA fallback and the request path. Inspect the response content type. |
| Score is unavailable | Use a job description with explicit skill names. A generic title may contain no recognized terms. |
| PDF text is missing | Try selecting text in the original document. Run OCR on scans or export an unlocked copy. Verify the PDF worker and native canvas dependencies in production. |
| AI generation fails | Distinguish validation, quota and provider errors. Check the configured model and environment. Continue in guided mode when appropriate. |
| Export fails | Check the export model, Chromium package, function duration and server logs. Successful interview generation does not prove export availability. |

### Next engineering milestones

1. Add role-specific dictionary tests, transparent term highlighting and better handling of abbreviations.
2. Add opt-in OCR with explicit privacy information, and a preview of the extracted text before saving.
3. Add cross-browser tests for microphone permissions, voice support and PDF output. Measure latency and failures without logging resume content.

### Conclusion

The application connects a reproducible resume comparison to optional coaching and a reviewable five-question session. Its most useful distinction is between evidence the user can inspect, such as a missing term, and suggestions that require judgement, such as a generated answer.

## Source guide and glossary

### Primary project sources

The implementation reviewed is the local main working tree, including changes pending commit. Paths are relative to the repository root. This report describes the configured behavior rather than a specific provider contract.

| Source path | Evidence |
| --- | --- |
| Frontend/src/app.routes.jsx and App.jsx | Routes, authentication boundary and query client lifetime. |
| Frontend/src/features/home | Sample role comparisons, practice prompts and public navigation. |
| Frontend/src/features/dashboard | Summary list, skill insights, layout and navigation behavior. |
| Frontend/src/features/interview | Upload, report UI, mock session state, timers, transcript and media cleanup. |
| Backend/src/routes and middleware | Route dispatch, JWT checks and upload limits. |
| Backend/src/controllers | Validation, user ownership, Gemini tasks, persistence and PDF response. |
| Backend/src/services | PDF worker, matching patterns, AI prompts, model settings and rendering. |
| Backend/src/models and Backend/test | Schemas, indexes, fixtures and automated checks. |
| api/index.js and vercel.json | Function entry point, connection reuse, deployment settings and routing. |

### Glossary

- ATS means applicant tracking system. The app estimates keyword coverage and does not have access to an employer's ATS.
- DFD means data flow diagram. P identifies a process and D identifies a data store.
- JWT means JSON Web Token. PKCE means Proof Key for Code Exchange. OAuth handles the Google authorization flow.
- SPA means single-page application. OCR means optical character recognition. A PDF can contain scanned images without extractable text.
- API means application programming interface. A UUID is the identifier used to distinguish a mock interview run.
