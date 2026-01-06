const mongoose = require('mongoose');

/**
 * Submission Schema
 * One document = one code submission
 * Used for:
 * - student history
 * - admin analytics
 * - accuracy & progress
 */
const submissionSchema = new mongoose.Schema(
  {
    // Student reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    // Programming language
    language: {
      type: String,
      required: true,
      index: true
    },

    // Submitted source code
    sourceCode: {
      type: String,
      required: true
    },

    // Execution output
    stdout: {
      type: String,
      default: ''
    },

    stderr: {
      type: String,
      default: ''
    },

    // Exit code from runner (0 = success)
    exitCode: {
      type: Number,
      required: true
    },

    /**
     * MULTI accuracy metrics
     */
    metrics: {
      // exitCode === 0
      success: {
        type: Boolean,
        required: true
      },

      // no runtime error
      runtimeClean: {
        type: Boolean,
        required: true
      },

      // future (testcases)
      testcasesPassed: {
        type: Number,
        default: null
      },

      testcasesTotal: {
        type: Number,
        default: null
      }
    }
  },
  {
    timestamps: true
  }
);

// Helpful indexes for admin analytics
submissionSchema.index({ user: 1, createdAt: -1 });
submissionSchema.index({ user: 1, language: 1 });

module.exports = mongoose.model('Submission', submissionSchema);