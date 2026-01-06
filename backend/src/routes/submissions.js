const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Submission = require('../models/Submission');

const QuestionSubmission = require('../models/QuestionSubmission');

// Get history of Question Submissions
router.get('/questions', auth(), async (req, res) => {
  const submissions = await QuestionSubmission.find({ student: req.user.id })
    .sort({ createdAt: -1 })
    .populate('question', 'title category difficulty'); // Populate question details

  res.json(submissions);
});

// Get last 5 submissions
router.get('/me', auth(), async (req, res) => {
  const limit = Number(req.query.limit) || 5;

  const submissions = await Submission.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(limit);

  res.json(submissions);
});

// Get full history
router.get('/me/all', auth(), async (req, res) => {
  const submissions = await Submission.find({ user: req.user.id })
    .sort({ createdAt: -1 });

  res.json(submissions);
});

// Delete submission
router.delete('/:id', auth(), async (req, res) => {
  await Submission.deleteOne({
    _id: req.params.id,
    user: req.user.id
  });
  res.json({ success: true });
});

module.exports = router;