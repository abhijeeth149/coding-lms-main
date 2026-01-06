const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Submission = require('../models/Submission');

const router = express.Router();

/**
 * GET /api/admin/students
 * - List all students with analytics
 */
router.get('/students', auth('admin'), async (req, res) => {
  try {
    // Get all students
    const students = await User.find({ role: 'student' })
      .select('name email createdAt')
      .lean();

    // For each student, compute analytics
    const result = await Promise.all(
      students.map(async (student) => {
        const submissions = await Submission.find({
          user: student._id
        });

        const total = submissions.length;

        const successCount = submissions.filter(
          (s) => s.metrics?.success
        ).length;

        const runtimeCleanCount = submissions.filter(
          (s) => s.metrics?.runtimeClean
        ).length;

        const languagesUsed = [
          ...new Set(submissions.map((s) => s.language))
        ];

        return {
          id: student._id,
          name: student.name,
          email: student.email,
          totalSubmissions: total,
          languagesUsed,
          accuracy: {
            successRate:
              total > 0 ? Math.round((successCount / total) * 100) : 0,
            runtimeCleanRate:
              total > 0
                ? Math.round((runtimeCleanCount / total) * 100)
                : 0
          }
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error('Admin students error:', err.message);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

/**
 * GET /api/admin/submissions/:studentId
 * - View submissions of a student
 */
router.get(
  '/submissions/:studentId',
  auth('admin'),
  async (req, res) => {
    try {
      const submissions = await Submission.find({
        user: req.params.studentId
      })
        .sort({ createdAt: -1 })
        .lean();

      res.json(submissions);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch submissions' });
    }
  }
);

/**
 * DELETE /api/admin/submissions/:id
 * - Delete a submission
 */
router.delete(
  '/submissions/:id',
  auth('admin'),
  async (req, res) => {
    try {
      await Submission.findByIdAndDelete(req.params.id);
      res.json({ msg: 'Submission deleted' });
    } catch (err) {
      res.status(500).json({ error: 'Delete failed' });
    }
  }
);

/**
 * DELETE /api/admin/reset/:studentId
 * - Reset all submissions of a student
 */
router.delete(
  '/reset/:studentId',
  auth('admin'),
  async (req, res) => {
    try {
      await Submission.deleteMany({ user: req.params.studentId });
      res.json({ msg: 'Student progress reset' });
    } catch (err) {
      res.status(500).json({ error: 'Reset failed' });
    }
  }
);

module.exports = router;