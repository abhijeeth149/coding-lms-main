const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: ['LANGUAGE', 'DSA'],
      required: true
    },

    // For LANGUAGE questions (e.g. "python", "java")
    // Store as array to support multiple languages for one question if needed
    supportedLanguages: {
      type: [String],
      default: []
    },

    // For DSA questions (e.g. "Arrays", "DP")
    topic: {
      type: String,
      default: null
    },

    // Question Type
    type: {
      type: String,
      enum: ['CODING', 'MCQ'],
      default: 'CODING'
    },

    // For MCQ
    options: [
      {
        text: String,
        isCorrect: Boolean
      }
    ],

    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy'
    },

    marks: {
      type: Number,
      default: 10
    },

    testCases: [
      {
        input: {
          type: String,
          default: ''
        },
        output: {
          type: String,
          required: true
        },
        isHidden: {
          type: Boolean,
          default: true
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
