const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  runId: { type: String, required: true },
  role: { type: String, required: true },
  mode: { type: String, enum: ['ai', 'practice'], required: true },
  turns: [{ _id: false, question: String, answer: String }],
  feedback: { strengths: [String], improvements: [String], nextStep: String },
}, { timestamps: true });

sessionSchema.index({ user: 1, runId: 1 }, { unique: true });
module.exports = mongoose.model('MockInterviewSession', sessionSchema);
