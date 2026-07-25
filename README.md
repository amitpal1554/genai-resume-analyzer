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
npm run dev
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
PORT=
MONGO_URI=
JWT_SECRET=
GOOGLE_API_KEY=
```

## Future Improvements

- Resume Improvement Suggestions
- Company-wise ATS Analysis
- AI Chat Assistant
- Multiple Resume Templates
- Email Report Sharing

## Author

**Amit Pal**
