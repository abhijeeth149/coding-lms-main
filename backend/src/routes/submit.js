const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const Submission = require('../models/Submission');

const router = express.Router();

/**
 * Piston language config
 */
const PISTON_CONFIG = {
  python: { language: 'python', version: '3.10.0' },
  javascript: { language: 'javascript', version: '18.15.0' },
  c: { language: 'c', version: '10.2.0' },
  cpp: { language: 'c++', version: '10.2.0' },
  java: { language: 'java', version: '15.0.2' },
  go: { language: 'go', version: '1.16.2' }
};

/**
 * POST /api/submit
 * - Student only
 * - Executes code
 * - STORES submission
 */
router.post('/', auth('student'), async (req, res) => {
  const { language, source, stdin } = req.body;

  if (!language || !source) {
    return res
      .status(400)
      .json({ error: 'Language and source code are required' });
  }

  const config = PISTON_CONFIG[language.toLowerCase()];
  if (!config) {
    return res.status(400).json({
      error: `Language '${language}' is not supported`
    });
  }

  try {
    // 1️⃣ Execute code
    const pistonRes = await axios.post(
      'https://emkc.org/api/v2/piston/execute',
      {
        language: config.language,
        version: config.version,
        files: [{ content: source }],
        stdin: stdin || ''
      }
    );

    const run = pistonRes.data.run;

    const stdout = run.stdout || '';
    const stderr = run.stderr || '';
    const exitCode = run.code;

    // 2️⃣ Accuracy metrics
    const success = exitCode === 0;
    const runtimeClean = success && !stderr;

    // 3️⃣ Save submission
    const submission = await Submission.create({
      user: req.user.id,
      language: language.toLowerCase(),
      sourceCode: source,
      stdout,
      stderr,
      exitCode,
      metrics: {
        success,
        runtimeClean
      }
    });

    // 4️⃣ Respond
    res.json({
      message: 'Submission saved',
      submissionId: submission._id,
      stdout,
      stderr,
      exitCode
    });
  } catch (err) {
    console.error('Submit error:', err.message);
    res.status(500).json({ error: 'Submission failed' });
  }
});

module.exports = router;