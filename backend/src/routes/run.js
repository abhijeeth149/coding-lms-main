const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');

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
 * POST /api/run
 * - Student only
 * - Executes code
 * - DOES NOT save anything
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

    res.json({
      stdout: run.stdout || '',
      stderr: run.stderr || '',
      exitCode: run.code
    });
  } catch (err) {
    console.error('Run error:', err.message);
    res.status(500).json({ error: 'Execution failed' });
  }
});

module.exports = router;