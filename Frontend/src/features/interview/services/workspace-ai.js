import { requestAi } from './interview.api.js';

export const aiProvider = 'Gemini';

export function aiErrorMessage(error) {
  return error.response?.data?.message
    || (error.code === 'ECONNABORTED' ? 'The request took too long. Try again.' : error.message)
    || 'AI is temporarily unavailable. Try again.';
}

function generate(task, input, {signal, onStatus, language}) {
  onStatus?.('Generating with Gemini...');
  return requestAi({task, language, ...input}, signal);
}

export function nextInterviewQuestion(candidate, turns, options) {
  const { role, resume, jobDescription, selfDescription } = candidate;
  return generate('question', {
    candidate: {
      role, resume: resume?.slice(0, 3200),
      jobDescription: jobDescription?.slice(0, 1400),
      selfDescription: selfDescription?.slice(0, 400),
    },
    turns: turns.slice(-4),
  }, options);
}

export function interviewFeedback(role, turns, options) {
  return generate('feedback', {role, turns}, options);
}

export function generateReportSection(report, section, options) {
  return generate(section, {reportId: report._id}, options);
}
