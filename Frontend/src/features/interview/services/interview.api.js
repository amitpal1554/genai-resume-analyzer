import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  timeout: 20000,
});

function resumeForm(resumeFile) {
  const data = new FormData();
  data.append('resume', resumeFile);
  return data;
}

export async function genrateInterviewReport({ jobDescription, selfDescription, resumeFile }) {
  const data = resumeForm(resumeFile);
  data.append('jobDescription', jobDescription);
  data.append('selfDescription', selfDescription);
  return (await api.post('/api/interview', data)).data;
}

export async function getInterviewReportById(interviewId, { signal } = {}) {
  return (await api.get(`/api/interview/report/${encodeURIComponent(interviewId)}`, { signal })).data;
}

export async function getAllInterviewReports() {
  const { data } = await api.get('/api/interview');
  if (!Array.isArray(data?.interviewReports)) {
    throw new Error('Invalid interview reports response');
  }
  return data;
}

export async function generateResumePdf({ interviewReportId }) {
  return (await api.post(`/api/interview/resume/pdf/${encodeURIComponent(interviewReportId)}`, null, { responseType: 'blob', timeout: 90000 })).data;
}

export async function parseMockResume(resumeFile, signal) {
  return (await api.post('/api/interview/parse-resume', resumeForm(resumeFile), { signal })).data;
}

export async function requestAi(input, signal) {
  return (await api.post('/api/interview/gemini', input, { signal, timeout: 55000 })).data.result;
}

export async function saveReportSection(reportId, section, details, signal) {
  return (await api.patch(`/api/interview/report/${encodeURIComponent(reportId)}/${section}`, details, { signal })).data;
}

export async function getMockSessions(signal) {
  return (await api.get('/api/interview/mock-sessions', { signal })).data;
}

export async function saveMockSession(session, signal) {
  return (await api.post('/api/interview/mock-sessions', session, { signal })).data;
}
