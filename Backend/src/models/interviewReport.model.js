const mongoose = require('mongoose');

// ---- Technical Question Sub-schema ----
const technicalQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Technical question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
    },
  },
  { _id: false }
);

// ---- Behavioral Question Sub-schema ----
const behavioralQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Behavioral question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
    },
  },
  { _id: false }
);

// ---- Skill Gap Sub-schema ----
const skillGapSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: [true, "Skill name is required"],
    },
    severity: {
      type: String,
      enum: {
        values: ["low", "med", "high"],
        message: "Severity must be one of: low, med, high",
      },
      required: [true, "Severity is required"],
    },
  },
  { _id: false }
);

// ---- Preparation Plan Sub-schema ----
const preparationPlanSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: [true, "Day is required"],
    },
    focus: {
      type: String,
      required: [true, "Focus is required"],
    },
    tasks: {
      type: [String],
      default: [],
    },
    resource: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

// ---- Main Interview Report Schema ----
const interviewReportSchema = new mongoose.Schema(
  {
    jobDescription: {
      type: String,
      required: [true, "Job description is required"],
    },
    resume: {
      type: String,
    },
    selfDescription: {
      type: String,
    },
    scoreSource: { type: String, enum: ['keyword'] },
    matchScore: {
      type: Number,
      min: [0, "Match score cannot be less than 0"],
      max: [100, "Match score cannot be more than 100"],
    },
    score: {
      technical: {
        type: Number,
        min: 0,
        max: 100,
      },
      behavioral: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [behavioralQuestionSchema],
    skillGaps: [skillGapSchema],
    preparationPlan: [preparationPlanSchema],
    user:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"users"
    },
    title:{
      type :String,
      required:[true,"Job title is required"]
    }
  },
  { timestamps: true }
);

const InterviewReportModel = mongoose.model("InterviewReportModel", interviewReportSchema);

module.exports = InterviewReportModel;