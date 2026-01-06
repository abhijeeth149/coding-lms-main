import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Languages() {
  const navigate = useNavigate();

  const languages = [
    { id: 'python', name: 'Python' },
    { id: 'java', name: 'Java' },
    { id: 'cpp', name: 'C++' },
    { id: 'c', name: 'C' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'go', name: 'Go' }
  ];

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Languages</h2>
      <p style={styles.subtitle}>
        Practice language‑specific programming problems
      </p>

      <div style={styles.grid}>
        {languages.map((lang) => (
          <div key={lang.id} style={styles.card}>
            <h3 style={styles.langTitle}>{lang.name}</h3>
            <button
              style={styles.btn}
              onClick={() =>
                navigate(`/student/languages/${lang.id}`)
              }
            >
              View Questions →
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate('/student')}
        style={styles.back}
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
    background: 'radial-gradient(circle at top, #0f172a, #020617)',
    color: '#ffffff',
    padding: '40px',
    fontFamily: 'system-ui'
  },
  title: {
    fontSize: 28,
    marginBottom: 6
  },
  subtitle: {
    color: '#94a3b8',
    marginBottom: 30
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 20
  },
  card: {
    background: '#020617',
    padding: 24,
    borderRadius: 16,
    boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  langTitle: {
    marginBottom: 16
  },
  btn: {
    background: '#22c55e',
    color: '#000',
    border: 'none',
    padding: '10px 16px',
    borderRadius: 8,
    fontWeight: 700,
    cursor: 'pointer'
  },
  back: {
    marginTop: 40,
    background: 'none',
    border: '1px solid #1e293b',
    color: '#94a3b8',
    padding: '8px 14px',
    borderRadius: 8,
    cursor: 'pointer'
  }
};
