import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function AdminQuestions() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'LANGUAGE',
    language: 'python',
    topic: '',
    difficulty: 'easy',
    expectedOutput: ''
  });

  /* ================= LOAD QUESTIONS ================= */
  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await auth.client.get('/api/admin/questions');
      setQuestions(res.data);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  /* ================= CREATE ================= */
  const createQuestion = async () => {
    if (!form.title || !form.description) {
      alert('Title and description required');
      return;
    }

    if (form.category === 'DSA' && !form.topic) {
      alert('Topic is required for DSA questions');
      return;
    }

    // Post form with expectedOutput
    await auth.client.post('/api/admin/questions', form);

    setForm({
      title: '',
      description: '',
      category: 'LANGUAGE',
      language: 'python',
      topic: '',
      difficulty: 'easy',
      expectedOutput: ''
    });
    loadQuestions();
  };

  /* ================= DELETE ================= */
  const deleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await auth.client.delete(`/api/admin/questions/${id}`);
    loadQuestions();
  };

  return (
    <div style={styles.page}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h1>Question Manager</h1>
          <p style={{ color: '#94a3b8' }}>Create and manage coding / DSA questions</p>
        </div>
        <button
          onClick={() => navigate('/admin/questions/new')}
          style={{
            background: '#22c55e',
            color: '#000',
            border: 'none',
            padding: '12px 24px',
            borderRadius: 10,
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 15
          }}
        >
          + Create New Question
        </button>
      </div>

      {/* ================= LIST ================= */}
      <div style={styles.card}>
        <h3>Existing Questions</h3>

        {loading && <p style={styles.muted}>Loading…</p>}

        {!loading &&
          questions.map((q) => (
            <div key={q._id} style={styles.item}>
              <div>
                <strong>{q.title}</strong>
                <div style={styles.meta}>
                  {q.category} · {q.category === 'DSA' ? q.topic : (q.supportedLanguages?.[0] || 'Any')} · {q.difficulty}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() =>
                    navigate(`/admin/questions/${q._id}/edit`)
                  }
                  style={styles.editBtn}
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteQuestion(q._id)}
                  style={styles.deleteBtn}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
      {/* BACK */}
      <button
        onClick={() => navigate('/admin')}
        style={styles.backBtn}
      >
        ← Back to Dashboard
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
  subtitle: {
    color: '#94a3b8',
    marginBottom: 24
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
    height: 90,
    padding: 12,
    marginBottom: 12,
    borderRadius: 8
  },
  row: {
    display: 'flex',
    gap: 12,
    marginBottom: 14
  },
  select: {
    flex: 1,
    padding: 10,
    borderRadius: 8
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
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid #1e293b'
  },
  meta: {
    fontSize: 13,
    color: '#94a3b8'
  },
  editBtn: {
    background: '#2563eb',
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
    padding: '6px 14px',
    borderRadius: 8,
    cursor: 'pointer'
  },
  tcRow: {
    display: 'flex',
    gap: 10,
    marginBottom: 10
  },
  tcInput: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    border: '1px solid #ccc', // Add border for visibility
    fontFamily: 'monospace',
    minHeight: 38
  },
  secondaryBtn: {
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: '13px'
  },
  muted: {
    color: '#94a3b8'
  },
  backBtn: {
    position: 'fixed',
    bottom: 20,
    left: 20,
    background: '#020617',
    color: '#94a3b8',
    border: '1px solid #1e293b',
    padding: '8px 14px',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer'
  }
};
