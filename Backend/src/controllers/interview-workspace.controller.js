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
const gemini = require('../services/workspace-ai');
const turns = z.array(z.object({question: text(350), answer: text(1600)})).max(5);
const aiRequest = z.discriminatedUnion('task', [
  z.object({task: z.enum(['questions', 'plan']), reportId: z.string().regex(/^[a-f0-9]{24}$/i)}),
  z.object({task: z.literal('question'), turns: turns.max(4), candidate: z.object({
    role: text(160), resume: text(30000), jobDescription: z.string().max(5000).nullish(),
    selfDescription: z.string().max(6000).nullish(),
  })}),
  z.object({task: z.literal('feedback'), role: text(160), turns: turns.min(1)}),
]);

async function readResume(req, res) {
  if (!req.file) {
    res.status(400).json({ message: 'Choose a resume PDF.' });
    return null;
  }
  try {
    const content = await extractResumeText(req.file);
    if (content.length >= 15) return content.slice(0, 30000);
    res.status(422).json({ message: 'Too little text found. For a scanned resume, use OCR and upload a PDF with selectable text.' });
  } catch (error) {
    if (error.name === 'PasswordException') {
      res.status(422).json({ message: 'This PDF is password-protected. Upload an unlocked copy.' });
    } else if (error.name === 'InvalidPDFException' || error.name === 'FormatError') {
      res.status(422).json({ message: 'Invalid or damaged PDF. Export your resume as a new PDF and upload it again.' });
    } else {
      console.error('Resume extraction failed', error.name, error.code, /worker/i.test(error.message) ? 'worker' : 'parser');
      res.status(500).json({ message: 'The PDF reader failed. Please retry or export a fresh PDF.' });
    }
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

async function askGemini(req, res) {
  const input = aiRequest.safeParse(req.body);
  if (!input.success) return res.status(400).json({message: 'Check the interview details and try again.'});
  if (!process.env.GOOGLE_GENAI_API_KEY) return res.status(503).json({message: 'Gemini is not configured.'});
  const data = input.data;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  res.once('close', cancel);
  const options = {
    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(42000)]),
    language: req.body.language === 'hi-IN' ? 'Hindi in Devanagari script' : 'English',
  };
  try {
    let result;
    if (data.task === 'question') {
      result = await gemini.nextInterviewQuestion(data.candidate, data.turns, options);
    } else if (data.task === 'feedback') {
      result = await gemini.interviewFeedback(data.role, data.turns, options);
    } else {
      const report = await Report.findOne({_id: data.reportId, user: req.user.id}).lean();
      if (!report) return res.sendStatus(404);
      if (data.task === 'questions' && (report.technicalQuestions?.length || report.behavioralQuestions?.length)) {
        result = {technicalQuestions: report.technicalQuestions, behavioralQuestions: report.behavioralQuestions};
      } else if (data.task === 'plan' && report.preparationPlan?.length) {
        result = {preparationPlan: report.preparationPlan};
      } else {
        result = await gemini.generateReportSection(report, data.task, options);
      }
    }
    return res.json({result});
  } catch (error) {
    if (controller.signal.aborted) return;
    if (error.status === 429) return res.status(429).json({message: 'Gemini usage limit reached. Try again later or use guided practice.'});
    console.error('Gemini request failed', data.task, error.status || error.name);
    return res.status(503).json({message: 'Gemini could not finish this request. Try again or use guided practice.'});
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

module.exports = { parseResume, startAnalysis, saveReportSection, askGemini, listSessions, saveSession };
