const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Submission = require('../models/Submission');

const router = express.Router();

/**
 * =========================
 * GET all students
 * =========================
 * GET /api/admin/students
 */
router.get('/students', auth('admin'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).lean();

    const result = [];

    for (const student of students) {
      const submissions = await Submission.find({
        user: student._id
      });

      const totalSubmissions = submissions.length;

      const successCount = submissions.filter(
        (s) => s.metrics?.success
      ).length;

      const runtimeCleanCount = submissions.filter(
        (s) => s.metrics?.runtimeClean
      ).length;

      const languagesUsed = [
        ...new Set(submissions.map((s) => s.language))
      ];

      result.push({
        id: student._id,
        name: student.name,
        email: student.email,
        totalSubmissions,
        languagesUsed,
        accuracy: {
          successRate:
            totalSubmissions > 0
              ? Math.round((successCount / totalSubmissions) * 100)
              : 0,
          runtimeCleanRate:
            totalSubmissions > 0
              ? Math.round(
                  (runtimeCleanCount / totalSubmissions) * 100
                )
              : 0
        }
      });
    }

    res.json(result);
  } catch (err) {
    console.error('Admin students error:', err.message);
    res.status(500).json({ error: 'Failed to load students' });
  }
});

/**
 * =========================
 * GET student submissions
 * =========================
 * GET /api/admin/submissions/:studentId
 */
router.get(
  '/submissions/:studentId',
  auth('admin'),
  async (req, res) => {
    try {
      const submissions = await Submission.find({
        user: req.params.studentId
      }).sort({ createdAt: -1 });

      res.json(submissions);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load submissions' });
    }
  }
);

/**
 * =========================
 * DELETE single submission
 * =========================
 * DELETE /api/admin/submissions/:submissionId
 */
router.delete(
  '/submissions/:submissionId',
  auth('admin'),
  async (req, res) => {
    try {
      await Submission.findByIdAndDelete(req.params.submissionId);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete submission' });
    }
  }
);

/**
 * =========================
 * RESET student submissions
 * =========================
 * DELETE /api/admin/reset/:studentId
 */
router.delete(
  '/reset/:studentId',
  auth('admin'),
  async (req, res) => {
    try {
      await Submission.deleteMany({
        user: req.params.studentId
      });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to reset student' });
    }
  }
);

module.exports = router;
