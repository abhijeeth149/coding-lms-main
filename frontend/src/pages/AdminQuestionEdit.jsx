import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function AdminQuestionEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state for question details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('LANGUAGE');
  const [language, setLanguage] = useState('python'); // For LANGUAGE category
  const [topic, setTopic] = useState(''); // For DSA category
  const [difficulty, setDifficulty] = useState('easy');
  const [marks, setMarks] = useState(10);
  const [type, setType] = useState('CODING'); // Assuming default type is CODING
  const [options, setOptions] = useState([]); // For MCQ type, if applicable

  // Test cases state
  const [testCases, setTestCases] = useState([
    { input: '', output: '', isHidden: false }
  ]);

  const isEdit = !!id; // Determine if we are in edit mode

  /* ================= LOAD QUESTION ================= */
  useEffect(() => {
    if (isEdit) {
      loadQuestion();
    } else {
      setLoading(false); // If not editing, no need to load, just show empty form
    }
  }, [id, isEdit]); // Added isEdit to dependency array

  const loadQuestion = async () => {
    try {
      const res = await auth.client.get(`/api/admin/questions/${id}`);
      const q = res.data;

      setTitle(q.title);
      setDescription(q.description);
      setCategory(q.category);
      setLanguage(q.supportedLanguages?.[0] || 'python'); // Assuming first language is the primary one
      setTopic(q.topic || '');
      setDifficulty(q.difficulty);
      setMarks(q.marks || 10);
      setType(q.type || 'CODING'); // Default to CODING if not specified

      // Load test cases or fallback from expectedOutput
      if (q.testCases && q.testCases.length > 0) {
        setTestCases(q.testCases);
      } else if (q.expectedOutput) {
        // Migration fallback for UI: if old question has expectedOutput, convert to a single public test case
        setTestCases([{ input: '', output: q.expectedOutput, isHidden: false }]);
      } else {
        // If no test cases and no expectedOutput, ensure at least one empty test case
        setTestCases([{ input: '', output: '', isHidden: false }]);
      }

      if (q.options) setOptions(q.options);

    } catch (err) {
      alert('Failed to load question');
      console.error(err);
      navigate('/admin/questions'); // Redirect if load fails
    } finally {
      setLoading(false);
    }
  };

  /* ================= SAVE ================= */
  const saveQuestion = async () => {
    setSaving(true);

    // VALIDATION: Ensure at least one public test case for CODING type
    if (type === 'CODING') {
      const hasPublic = testCases.some(tc => !tc.isHidden);
      if (!hasPublic) {
        alert('You must have at least one PUBLIC test case for CODING questions.');
        setSaving(false);
        return;
      }
    }


    const payload = {
      title,
      description,
      category,
      supportedLanguages: category === 'LANGUAGE' ? [language] : [], // Only send language if category is LANGUAGE
      topic: category === 'DSA' ? topic : null, // Only send topic if category is DSA
      difficulty,
      marks,
      type,
      testCases: type === 'CODING' ? testCases : [], // Only send testCases for CODING type
    };

    if (type === 'MCQ') {
      payload.options = options; // Add options for MCQ type
    }

    try {
      if (isEdit) {
        await auth.client.put(`/api/admin/questions/${id}`, payload);
      } else {
        await auth.client.post('/api/admin/questions', payload);
      }
      navigate('/admin/questions');
    } catch (err) {
      console.error(err);
      alert('Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  /* ================= TEST CASE HELPERS ================= */
  const updateTestCase = (index, field, value) => {
    const updated = [...testCases];
    updated[index][field] = value;
    setTestCases(updated);
  };

  const addTestCase = () => {
    setTestCases([...testCases, { input: '', output: '', isHidden: true }]);
  };

  const removeTestCase = (index) => {
    if (testCases.length === 1) {
      alert('You must have at least one test case.');
      return;
    }
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  /* ================= RENDER ================= */
  if (loading) {
    return (
      <div style={styles.page}>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h1>{isEdit ? 'Edit Question' : 'New Question'}</h1>

      {/* ================= DETAILS ================= */}
      <div style={styles.card}>
        <input
          style={styles.input}
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          style={styles.textarea}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div style={styles.row}>
          <select
            style={styles.select}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="LANGUAGE">Language</option>
            <option value="DSA">DSA</option>
          </select>

          {category === 'LANGUAGE' && (
            <select
              style={styles.select}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="javascript">JavaScript</option>
              <option value="go">Go</option>
            </select>
          )}

          {category === 'DSA' && (
            <input
              style={{ ...styles.input, marginBottom: 0, flex: 1 }}
              placeholder="Topic (e.g. Arrays)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          )}

          <select
            style={styles.select}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <input
            type="number"
            style={{ ...styles.input, marginBottom: 0, width: 80 }}
            placeholder="Marks"
            value={marks}
            onChange={(e) => setMarks(parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      {/* ================= TEST CASES (VERIFICATION) ================= */}
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <h3>Test Cases (Verification)</h3>
          <button onClick={addTestCase} style={styles.addBtn}>+ Add Case</button>
        </div>

        {testCases.map((tc, index) => (
          <div key={index} style={styles.testCaseCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontWeight: 'bold', color: '#94a3b8' }}>Case #{index + 1} {index === 0 && '(Public)'}</span>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={tc.isHidden}
                    onChange={(e) => updateTestCase(index, 'isHidden', e.target.checked)}
                  />
                  Hidden
                </label>
                <button onClick={() => removeTestCase(index)} style={styles.delBtn}>Remove</button>
              </div>
            </div>

            <div style={styles.tcRow}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, marginBottom: 4, color: '#64748b' }}>Input (stdin)</div>
                <textarea
                  style={styles.tcInput}
                  placeholder="Input"
                  value={tc.input}
                  onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, marginBottom: 4, color: '#64748b' }}>Expected Output (stdout)</div>
                <textarea
                  style={styles.tcInput}
                  placeholder="Output"
                  value={tc.output}
                  onChange={(e) => updateTestCase(index, 'output', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        <p style={{ color: '#64748b', fontSize: 13 }}>
          * Ensure at least one test case is NOT hidden (used for "Run Code").
        </p>
      </div>

      {/* ================= ACTIONS ================= */}
      <button onClick={saveQuestion} style={styles.primaryBtn}>
        {saving ? 'Saving…' : 'Save Changes'}
      </button>

      <button
        onClick={() => navigate(-1)}
        style={styles.backBtn}
      >
        ← Back
      </button>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  page: {
    minHeight: '100vh',
    background: '#020617',
    color: '#fff',
    padding: 30,
    fontFamily: 'system-ui'
  },
  card: {
    background: '#020617',
    borderRadius: 16,
    padding: 24,
    marginBottom: 30,
    boxShadow: '0 30px 60px rgba(0,0,0,0.6)'
  },
  input: {
    width: '100%',
    padding: 12,
    marginBottom: 12,
    borderRadius: 8
  },
  textarea: {
    width: '100%',
    height: 100,
    padding: 12,
    marginBottom: 12,
    borderRadius: 8
  },
  section: {
    marginBottom: 20,
    background: '#0f172a',
    padding: 15,
    borderRadius: 8
  },
  testCaseCard: {
    background: '#1e293b',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    border: '1px solid #334155'
  },
  addBtn: {
    background: '#3b82f6',
    border: 'none',
    color: '#fff',
    padding: '8px 12px',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600
  },
  delBtn: {
    background: '#dc2626',
    border: 'none',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 11
  },
  row: {
    display: 'flex',
    gap: 15
  },
  select: {
    flex: 1,
    padding: 10,
    borderRadius: 8
  },
  tcRow: {
    display: 'flex',
    gap: 10,
    marginBottom: 10,
    alignItems: 'flex-start'
  },
  tcInput: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    border: 'none',
    fontFamily: 'monospace',
    minHeight: 60,
    resize: 'vertical'
  },
  primaryBtn: {
    background: '#22c55e',
    color: '#000',
    border: 'none',
    padding: '12px 20px',
    borderRadius: 10,
    fontWeight: 800,
    cursor: 'pointer'
  },
  secondaryBtn: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: 8,
    cursor: 'pointer'
  },
  deleteBtn: {
    background: '#3b1f1f',
    color: '#ff6b6b',
    border: 'none',
    padding: '0 12px',
    borderRadius: 8,
    cursor: 'pointer'
  },
  backBtn: {
    marginTop: 20,
    background: 'none',
    border: '1px solid #1e293b',
    color: '#94a3b8',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer'
  }
};
