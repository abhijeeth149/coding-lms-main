const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Question = require('../models/Question');
const QuestionSubmission = require('../models/QuestionSubmission');

const router = express.Router();

/**
 * GET /api/admin/analytics/students
 * Student-wise performance analytics
 */
router.get('/students', auth('admin'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email')
      .lean();

    const result = [];

    for (const student of students) {
      const submissions = await QuestionSubmission.find({
        student: student._id
      }).populate('question');

      const totalAttempts = submissions.length;

      const solved = submissions.filter(
        (s) => s.status === 'SUCCESS'
      );

      const totalScore = solved.reduce(
        (sum, s) => sum + (s.score || 0),
        0
      );

      const languageSolved = solved.filter(
        (s) => s.question.category === 'LANGUAGE'
      ).length;

      const dsaSolved = solved.filter(
        (s) => s.question.category === 'DSA'
      ).length;

      result.push({
        studentId: student._id,
        name: student.name,
        email: student.email,
        totalAttempts,
        solved: solved.length,
        accuracy:
          totalAttempts > 0
            ? Math.round((solved.length / totalAttempts) * 100)
            : 0,
        totalScore,
        languageSolved,
        dsaSolved
      });
    }

    res.json(result);
  } catch (err) {
    console.error('Analytics error:', err.message);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

module.exports = router;
