const express = require('express');
const auth = require('../middleware/auth');
const Question = require('../models/Question');
const QuestionSubmission = require('../models/QuestionSubmission');

const router = express.Router();

/* =================================================
   GET /api/student/solved
   Returns solved question IDs
================================================= */
router.get('/solved', auth('student'), async (req, res) => {
  const submissions = await QuestionSubmission.find({
    student: req.user.id,
    status: 'SUCCESS'
  }).select('question');

  const solvedIds = [...new Set(submissions.map(s => s.question.toString()))];
  res.json(solvedIds);
});

/* =================================================
   GET /api/student/attempted
================================================= */
router.get('/attempted', auth('student'), async (req, res) => {
  const submissions = await QuestionSubmission.find({
    student: req.user.id
  }).select('question');

  const attemptedIds = [
    ...new Set(submissions.map(s => s.question.toString()))
  ];
  res.json(attemptedIds);
});

/* =================================================
   GET /api/student/unsolved
================================================= */
router.get('/unsolved', auth('student'), async (req, res) => {
  const allQuestions = await Question.find().select('_id');
  const solved = await QuestionSubmission.find({
    student: req.user.id,
    status: 'SUCCESS'
  }).select('question');

  const solvedSet = new Set(
    solved.map(s => s.question.toString())
  );

  const unsolved = allQuestions
    .filter(q => !solvedSet.has(q._id.toString()))
    .map(q => q._id);

  res.json(unsolved);
});

module.exports = router;
