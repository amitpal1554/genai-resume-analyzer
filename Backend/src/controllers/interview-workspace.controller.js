const mongoose = require('mongoose');
const { z } = require('zod');
const Report = require('../models/interviewReport.model');
const Session = require('../models/mockInterview.model');
const { extractResumeText } = require('../services/resume-text');
const { quickResumeMatch } = require('../services/resume-match');

const text = (max) => z.string().trim().min(1).max(max);
const question = z.object({ question: text(350), intention: text(500), answer: text(900) });
const questions = z.object({
  technicalQuestions: z.array(question).max(4),
  behavioralQuestions: z.array(question).max(4),
}).refine((value) => value.technicalQuestions.length + value.behavioralQuestions.length > 0);
const plan = z.object({
  preparationPlan: z.array(z.object({
    day: z.number().int().min(1).max(14),
    focus: text(180),
    tasks: z.array(text(450)).min(1).max(4),
    resource: z.array(text(300)).max(4),
  })).min(1).max(5),
});
const sessionSchema = z.object({
  runId: z.string().uuid(),
  role: text(160),
  mode: z.enum(['ai', 'practice']),
  turns: z.array(z.object({ question: text(350), answer: text(1600) })).min(1).max(5),
  feedback: z.object({
    strengths: z.array(text(300)).max(3),
    improvements: z.array(text(300)).max(3),
    nextStep: text(400),
  }).optional(),
});
const ollamaSchema = z.object({
  prompt: text(11000),
  maxTokens: z.number().int().min(32).max(850),
  json: z.boolean().optional(),
});

function localAiEnabled() {
  return process.env.ENABLE_LOCAL_AI === '1' || process.env.BIND_HOST === '127.0.0.1';
}

async function readResume(req, res) {
  if (!req.file) {
    res.status(400).json({ message: 'Choose a resume PDF.' });
    return null;
  }
  try {
    const content = await extractResumeText(req.file);
    if (content.length >= 15) return content.slice(0, 30000);
    res.status(422).json({ message: 'No readable text was found. Upload a text-based resume PDF.' });
  } catch {
    res.status(422).json({ message: 'This PDF could not be read. Try another file.' });
  }
  return null;
}

async function parseResume(req, res) {
  const resume = await readResume(req, res);
  if (resume) res.json({ resume });
}

async function startAnalysis(req, res) {
  const job = text(5000).safeParse(req.body?.jobDescription);
  const self = z.string().trim().max(6000).safeParse(req.body?.selfDescription ?? '');
  if (!job.success || !self.success) {
    return res.status(400).json({ message: 'Enter a job description of up to 5,000 characters and optional context of up to 6,000 characters.' });
  }

  const resume = await readResume(req, res);
  if (!resume) return;
  const interviewReport = await Report.create({
    user: req.user.id, resume, selfDescription: self.data, jobDescription: job.data,
    ...quickResumeMatch(resume, job.data),
  });
  return res.status(201).json({ interviewReport });
}

async function saveReportSection(req, res) {
  const { interviewId, section } = req.params;
  const schema = section === 'questions' ? questions : section === 'plan' ? plan : null;
  if (!schema || !mongoose.isValidObjectId(interviewId)) return res.sendStatus(404);
  const content = schema.safeParse(req.body);
  if (!content.success) return res.status(422).json({ message: 'The model returned incomplete report details. Try again.' });

  const owner = { _id: interviewId, user: req.user.id };
  const empty = section === 'questions'
    ? { 'technicalQuestions.0': { $exists: false }, 'behavioralQuestions.0': { $exists: false } }
    : { 'preparationPlan.0': { $exists: false } };
  const interviewReport = await Report.findOneAndUpdate(
    { ...owner, ...empty }, { $set: content.data }, { new: true, runValidators: true },
  ) || await Report.findOne(owner);
  if (!interviewReport) return res.sendStatus(404);
  return res.json({ interviewReport });
}

async function askLocalModel(req, res) {
  if (!localAiEnabled()) return res.sendStatus(404);
  const input = ollamaSchema.safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: 'Invalid local AI request.' });
  const { prompt, maxTokens, json } = input.data;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  res.once('close', cancel);
  try {
    const response = await fetch('http://127.0.0.1:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]),
      body: JSON.stringify({
        model: process.env.OLLAMA_INTERVIEW_MODEL || 'qwen3:1.7b',
        messages: [{ role: 'user', content: prompt }], stream: false, think: false,
        format: json ? 'json' : undefined,
        options: { num_ctx: 4096, num_predict: maxTokens, temperature: 0.35 },
      }),
    });
    if (!response.ok) return res.status(503).json({ message: 'Start Ollama and check that qwen3:1.7b is installed.' });
    const result = await response.json();
    if (!result.message?.content?.trim()) return res.status(502).json({ message: 'The local model returned no answer. Try again.' });
    return res.json({ text: result.message.content });
  } catch (error) {
    if (controller.signal.aborted) return;
    const timedOut = error.name === 'TimeoutError';
    return res.status(timedOut ? 504 : 503).json({
      message: timedOut ? 'Ollama took too long. Try again.' : 'Could not reach Ollama. Start it and try again.',
    });
  } finally {
    res.off('close', cancel);
  }
}

async function listSessions(req, res) {
  const sessions = await Session.find({ user: req.user.id }).select('-user -__v').sort({ createdAt: -1 }).limit(10).lean();
  res.json({ sessions });
}

async function saveSession(req, res) {
  const result = sessionSchema.safeParse(req.body);
  if (!result.success) return res.status(422).json({ message: 'Could not save this interview session.' });
  const { runId, ...fields } = result.data;
  const owner = { user: req.user.id, runId };
  let session;
  try {
    session = await Session.findOneAndUpdate(owner, { $setOnInsert: fields }, { upsert: true, new: true, runValidators: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
    session = await Session.findOne(owner);
  }
  return res.json({ session });
}

module.exports = { parseResume, startAnalysis, saveReportSection, askLocalModel, listSessions, saveSession };
