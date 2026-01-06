const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const Question = require('../models/Question');
const QuestionSubmission = require('../models/QuestionSubmission');

const router = express.Router();

/**
 * Piston config (reuse from run.js)
 */
const PISTON_CONFIG = {
  python: { language: 'python', version: '3.10.0' },
  javascript: { language: 'javascript', version: '18.15.0' },
  c: { language: 'c', version: '10.2.0' },
  cpp: { language: 'c++', version: '10.2.0' },
  java: { language: 'java', version: '15.0.2' },
  go: { language: 'go', version: '1.16.2' }
};


// =======================================================
// 1️⃣ GET LANGUAGE‑SPECIFIC QUESTIONS (Languages tab)
// =======================================================
router.get('/languages/:lang', auth('student'), async (req, res) => {
  const lang = req.params.lang.toLowerCase();

  const questions = await Question.find({
    category: 'LANGUAGE',
    supportedLanguages: lang
  }).select('-expectedOutput'); // hide expected output

  res.json(questions);
});


// =======================================================
// 2️⃣ GET DSA QUESTIONS BY TOPIC
// =======================================================
router.get('/dsa/:topic', auth('student'), async (req, res) => {
  const topic = req.params.topic;

  const questions = await Question.find({
    category: 'DSA',
    topic
  }).select('-expectedOutput');

  res.json(questions);
});


// =======================================================
// 2.5️⃣ GET SINGLE QUESTION
// =======================================================
router.get('/:id', auth('student'), async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).select('-expectedOutput');
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    res.json(question);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load question' });
  }
});


// =======================================================
// 2.6️⃣ GET SUBMISSIONS FOR A QUESTION
// =======================================================
router.get('/:id/submissions', auth('student'), async (req, res) => {
  try {
    const submissions = await QuestionSubmission.find({
      student: req.user.id,
      question: req.params.id
    }).sort({ createdAt: -1 });

    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load submissions' });
  }
});

// =======================================================
// 2.7️⃣ DRY RUN (RUN CODE)
// =======================================================
// =======================================================
// 2.7️⃣ DRY RUN (RUN CODE) - Public Test Case Only
// =======================================================
router.post('/:id/dry-run', auth('student'), async (req, res) => {
  const { code, language } = req.body;

  if (!language || !code) {
    return res.status(400).json({ error: 'Language and code required' });
  }

  const config = PISTON_CONFIG[language];
  if (!config) {
    return res.status(400).json({ error: 'Unsupported language' });
  }

  const question = await Question.findById(req.params.id);
  if (!question) return res.status(404).json({ error: 'Question not found' });

  // Find the SINGLE PUBLIC test case
  const publicTestCase = question.testCases.find(tc => !tc.isHidden);

  // Fallback if no public test case exists (legacy support or misconfig)
  if (!publicTestCase) {
    // If no test cases at all, we can't run
    return res.status(500).json({ error: 'No public test case configured for this question' });
  }

  try {
    const pistonRes = await axios.post(
      'https://emkc.org/api/v2/piston/execute',
      {
        language: config.language,
        version: config.version,
        files: [{ content: code }],
        stdin: publicTestCase.input || '' // Inject input
      }
    );
    const run = pistonRes.data.run;
    const stdout = (run.stdout || '').trim();
    const stderr = (run.stderr || '').trim();

    // Compare with Expected Output of the public test case
    const safeExpected = (publicTestCase.output || '').trim();
    const isSuccess = stdout === safeExpected;

    res.json({
      success: isSuccess,
      stdout,
      stderr,
      expected: safeExpected,
      exitCode: run.code
    });

  } catch (err) {
    res.json({ success: false, error: 'Execution Failed', stderr: err.message });
  }
});


// =======================================================
// 3️⃣ SUBMIT QUESTION (MCQ / CODING) - Run ALL Test Cases
// =======================================================
router.post('/:id/submit', auth('student'), async (req, res) => {
  const { answer, language } = req.body;

  const question = await Question.findById(req.params.id);
  if (!question) {
    return res.status(404).json({ error: 'Question not found' });
  }

  // ================= MCQ =================
  if (question.type === 'MCQ') {
    const correctOption = question.options.find(o => o.isCorrect);
    const isCorrect = correctOption?.text === answer;

    const submission = await QuestionSubmission.create({
      student: req.user.id,
      question: question._id,
      category: question.category,
      language: 'mcq',
      selectedOption: answer,
      status: isCorrect ? 'SUCCESS' : 'FAILED',
      score: isCorrect ? question.marks : 0,
      passed: isCorrect ? 1 : 0,
      total: 1
    });

    return res.json({
      success: isCorrect,
      score: submission.score
    });
  }

  // ================= CODING =================
  if (!language || !answer) {
    return res.status(400).json({ error: 'Language and code required' });
  }

  const config = PISTON_CONFIG[language];
  if (!config) {
    return res.status(400).json({ error: 'Unsupported language' });
  }

  try {
    const testCases = question.testCases;
    if (!testCases || testCases.length === 0) {
      return res.status(500).json({ error: 'No test cases defined' });
    }

    let passedCount = 0;
    let failed = false;
    let failureDetails = null; // To store detais of the first failure (if public)
    let executionOutput = ""; // To store logs

    for (const tc of testCases) {
      // Execute code against EACH test case
      const pistonRes = await axios.post(
        'https://emkc.org/api/v2/piston/execute',
        {
          language: config.language,
          version: config.version,
          files: [{ content: answer }],
          stdin: tc.input || ''
        }
      );

      const run = pistonRes.data.run;
      const stdout = (run.stdout || '').trim();
      const stderr = (run.stderr || '').trim();

      const expected = (tc.output || '').trim();

      // Strict comparison
      const isCorrect = (stdout === expected) && !stderr;

      if (isCorrect) {
        passedCount++;
      } else {
        // Stop on first failure
        failed = true;

        // If it's a PUBLIC test case, we can show details
        // If it's HIDDEN, do NOT show expected output
        if (!tc.isHidden) {
          failureDetails = {
            input: tc.input,
            expected: tc.output,
            actual: stdout,
            error: stderr
          };
          executionOutput = `Failed on Public Test Case.\nInput: ${tc.input}\nExpected: ${tc.output}\nActual: ${stdout}\nError: ${stderr}`;
        } else {
          executionOutput = `Failed on Hidden Test Case.`;
        }
        break; // Stop execution loop
      }
    }

    const success = !failed;
    if (success) {
      executionOutput = "All test cases passed!";
    }

    // Create Submission
    await QuestionSubmission.create({
      student: req.user.id,
      question: question._id,
      category: question.category,
      language,
      sourceCode: answer,
      status: success ? 'SUCCESS' : 'FAILED',
      score: success ? question.marks : 0,
      passed: passedCount,
      total: testCases.length,
      output: executionOutput // Store summary
    });

    res.json({
      success,
      output: executionOutput,
      passed: passedCount,
      total: testCases.length
    });

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Execution failed' });
  }
});

module.exports = router;
