# GenAI Resume Analyzer

An AI-powered Resume Analyzer that evaluates resumes, provides ATS scores, identifies skill gaps, and generates personalized interview questions using Google Gemini AI.

## Features

- ATS Resume Score
- Resume Analysis
- Skill Gap Detection
- Personalized Interview Questions
- AI-Based Career Suggestions
- PDF Resume Upload
- Secure User Authentication (JWT)
- Download Interview Report (PDF)

## Tech Stack

### Frontend
- React.js
- SCSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer

### AI
- Google Gemini API

## Project Structure

```
AP_GENAI
│
├── Frontend
├── Backend
└── postman
```

## Installation

### Clone Repository

```bash
git clone https://github.com/amitpal1554/genai-resume-analyzer.git
```

### Backend

```bash
cd Backend
npm install
npm start
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside the Backend folder.

```
PORT=3001
MONGO_URI=
JWT_SECRET=
GOOGLE_GENAI_API_KEY=
```

Open http://localhost:5173. Vite proxies development API requests to port 3001. If you change the backend port, start Vite with `API_PROXY_TARGET` set to the matching backend URL.

## Future Improvements

- Resume Improvement Suggestions
- Company-wise ATS Analysis
- AI Chat Assistant
- Multiple Resume Templates
- Email Report Sharing

## Author

**Amit Pal**


## AI Mock Interview and quick resume analysis

The dashboard offers AI Mock Interview from a saved report or a direct PDF upload.
The initial report uses a keyword match estimate. Open Interview questions or
Preparation plan to generate and save the detail on demand.

For local development, install Ollama and download the model once:

```powershell
ollama pull qwen3:1.7b
```

In the backend environment, set `ENABLE_LOCAL_AI=1` and keep Ollama on
`127.0.0.1:11434`. Optionally set `OLLAMA_INTERVIEW_MODEL` if a different local
model is installed. Restart the backend after changing the environment.

For production, build the frontend normally with `npm run build`. The browser
loads a WebLLM model when a user requests AI. The site must be served over HTTPS,
and the browser needs WebGPU and enough graphics memory. The first download
takes longer than subsequent requests. Guided practice works without WebGPU.
Ollama is not needed on the deployed backend. Set the frontend build's VITE_API_URL to the deployed API and set FRONTEND_ORIGIN
on the backend to the exact deployed frontend origin if using a new domain.

The mock interview and quick resume analysis do not use a paid AI API.
The existing AI-assisted resume PDF rewrite still uses its Gemini configuration.
