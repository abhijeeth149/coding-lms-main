const express = require('express');
const auth = require('../middleware/auth');
const Question = require('../models/Question');

const router = express.Router();

/**
 * =========================
 * GET all questions
 * =========================
 * GET /api/admin/questions
 */
router.get('/', auth('admin'), async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load questions' });
  }
});

/**
 * =========================
 * GET single question
 * =========================
 * GET /api/admin/questions/:id
 */
router.get('/:id', auth('admin'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    res.json(question);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load question' });
  }
});

/**
 * =========================
 * CREATE question
 * =========================
 * POST /api/admin/questions
 */
/**
 * =========================
 * CREATE question
 * =========================
 * POST /api/admin/questions
 */
router.post('/', auth('admin'), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      language, // Legacy
      supportedLanguages,
      topic,
      type,
      options,
      marks,
      difficulty,
      testCases
    } = req.body;

    // Map legacy 'language' to 'supportedLanguages' if needed
    let finalSupported = supportedLanguages || [];
    if (category === 'LANGUAGE' && language && finalSupported.length === 0) {
      finalSupported = [language];
    }

    const question = await Question.create({
      title,
      description,
      category,
      supportedLanguages: finalSupported,
      topic,
      type: type || 'CODING',
      marks: marks || 10,
      options: options || [],
      difficulty,
      testCases: testCases || []
    });

    res.json(question);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create question' });
  }
});

/**
 * =========================
 * UPDATE question  ❗IMPORTANT
 * =========================
 * PUT /api/admin/questions/:id
 */
router.put('/:id', auth('admin'), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      language, // Legacy
      supportedLanguages,
      topic,
      type,
      options,
      marks,
      difficulty,
      testCases
    } = req.body;

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Map legacy 'language'
    let finalSupported = supportedLanguages || question.supportedLanguages;
    if (category === 'LANGUAGE' && language) {
      // If frontend sent a single language, override or append?
      // Let's override to keep it simple as it's a dropdown in UI
      finalSupported = [language];
    }

    question.title = title;
    question.description = description;
    question.category = category;
    question.supportedLanguages = finalSupported;
    question.topic = topic || question.topic;
    question.type = type || question.type;
    if (options) question.options = options;
    if (marks) question.marks = marks;
    question.difficulty = difficulty;
    if (testCases) question.testCases = testCases;

    await question.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update question' });
  }
});

/**
 * =========================
 * DELETE question
 * =========================
 * DELETE /api/admin/questions/:id
 */
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

module.exports = router;
