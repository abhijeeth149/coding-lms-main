import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function DSA() {
  const navigate = useNavigate();

  const topics = [
    { id: 'Arrays', name: 'Arrays' },
    { id: 'Strings', name: 'Strings' },
    { id: 'LinkedLists', name: 'Linked Lists' },
    { id: 'Stacks', name: 'Stacks' },
    { id: 'Queues', name: 'Queues' },
    { id: 'Trees', name: 'Trees' },
    { id: 'Graphs', name: 'Graphs' },
    { id: 'DynamicProgramming', name: 'Dynamic Programming' }
  ];

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Data Structures & Algorithms</h2>
      <p style={styles.subtitle}>
        Solve DSA problems in any programming language
      </p>

      <div style={styles.grid}>
        {topics.map((topic) => (
          <div
            key={topic.id}
            style={styles.card}
            onClick={() => navigate(`/student/dsa/${topic.id}`)}
          >
            <h3>{topic.name}</h3>
            <p style={styles.cardText}>
              Practice {topic.name} problems
            </p>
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 20
  },
  card: {
    background: '#020617',
    padding: 24,
    borderRadius: 16,
    boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
    cursor: 'pointer',
    transition: 'transform 0.2s ease'
  },
  cardText: {
    marginTop: 8,
    fontSize: 14,
    color: '#94a3b8'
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
