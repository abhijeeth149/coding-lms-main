const mongoose = require('mongoose');

/**
 * QuestionSubmission Schema
 * One document = one question attempt
 */
const questionSubmissionSchema = new mongoose.Schema(
  {
    // Student who attempted
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    // Question reference
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      index: true
    },

    // Category snapshot (LANGUAGE / DSA)
    category: {
      type: String,
      enum: ['LANGUAGE', 'DSA'],
      required: true
    },

    // Programming language used (for coding questions)
    language: {
      type: String,
      default: null
    },

    // Submitted code (if coding)
    sourceCode: {
      type: String,
      default: null
    },

    // Execution output
    output: {
      type: String,
      default: null
    },

    // MCQ answer (future use)
    selectedOption: {
      type: String,
      default: null
    },

    // Evaluation result
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED'],
      required: true
    },

    // Testcase stats
    passed: {
      type: Number,
      default: 0
    },

    total: {
      type: Number,
      default: 0
    },

    // Score for this question
    score: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

/* ================= INDEXES ================= */
questionSubmissionSchema.index({ student: 1, createdAt: -1 });
questionSubmissionSchema.index({ question: 1 });

module.exports = mongoose.model(
  'QuestionSubmission',
  questionSubmissionSchema
);
