import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function LanguageQuestions() {
  const { lang } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    auth.client
      .get(`/api/questions/languages/${lang}`)
      .then((res) => setQuestions(res.data))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [lang]);

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>
        {lang.toUpperCase()} — Language Questions
      </h2>

      {loading && <p style={styles.muted}>Loading questions…</p>}

      {!loading && questions.length === 0 && (
        <p style={styles.muted}>No questions available.</p>
      )}

      {!loading &&
        questions.map((q) => (
          <div key={q._id} style={styles.card}>
            <div>
              <h3 style={styles.qTitle}>{q.title}</h3>
              <p style={styles.meta}>
                Topic: {q.topic} · Difficulty: {q.difficulty}
              </p>
            </div>

            <button
              style={styles.solveBtn}
              onClick={() => navigate(`/student/solve/${q._id}`)}
            >
              Solve →
            </button>
          </div>
        ))}

      <button onClick={() => navigate('/student/languages')} style={styles.back}>
        ← Back to Languages
      </button>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  page: {
    minHeight: '100vh',
    background: 'radial-gradient(circle at top, #0f172a, #020617)',
    color: '#ffffff',
    padding: '40px',
    fontFamily: 'system-ui'
  },
  title: {
    marginBottom: 24
  },
  muted: {
    color: '#94a3b8'
  },
  card: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: '#020617',
    padding: '18px',
    borderRadius: '14px',
    marginBottom: '14px',
    boxShadow: '0 15px 30px rgba(0,0,0,0.5)'
  },
  qTitle: {
    marginBottom: 4
  },
  meta: {
    fontSize: 13,
    color: '#94a3b8'
  },
  solveBtn: {
    background: '#22c55e',
    color: '#000',
    border: 'none',
    padding: '8px 16px',
    borderRadius: 8,
    fontWeight: 700,
    cursor: 'pointer'
  },
  back: {
    marginTop: 30,
    background: 'none',
    border: '1px solid #1e293b',
    color: '#94a3b8',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer'
  }
};
