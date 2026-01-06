import React from 'react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function StudentDashboard() {
  const user = auth.getUser();
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>
          Welcome, {user?.name || user?.email}
        </h1>
        <p style={styles.subtitle}>
          Choose a practice mode to continue learning
        </p>
      </div>

      {/* MAIN ACTIONS */}
      <div style={styles.grid}>
        {/* LANGUAGES */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Languages</h3>
          <p style={styles.cardText}>
            Practice language‑specific questions like Python, Java, C++ and more
          </p>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate('/student/languages')}
          >
            Go to Languages →
          </button>
        </div>

        {/* DSA */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>DSA</h3>
          <p style={styles.cardText}>
            Solve Data Structures & Algorithms problems in any language
          </p>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate('/student/dsa')}
          >
            Go to DSA →
          </button>
        </div>

        {/* FREE CODING */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Free Coding</h3>
          <p style={styles.cardText}>
            Write, run and submit your own code without questions
          </p>
          <button
            style={styles.primaryBtn}
            onClick={() => navigate('/student/editor')}
          >
            Open Code Editor →
          </button>
        </div>

        {/* HISTORY */}
        <div style={styles.cardSecondary}>
          <h3 style={styles.cardTitle}>Submission History</h3>
          <p style={styles.cardText}>
            View all your previous submissions and results
          </p>
          <button
            style={styles.secondaryBtn}
            onClick={() => navigate('/student/history')}
          >
            View History →
          </button>
        </div>
      </div>

      {/* LOGOUT */}
      <button
        onClick={() => {
          auth.clear();
          navigate('/login');
        }}
        style={styles.logoutBtn}
      >
        Logout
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
    fontFamily: 'system-ui',
    padding: '40px 24px'
  },

  header: {
    maxWidth: 1100,
    margin: '0 auto 36px'
  },

  title: {
    fontSize: 32,
    marginBottom: 6
  },

  subtitle: {
    color: '#94a3b8',
    fontSize: 16
  },

  grid: {
    maxWidth: 1100,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 24
  },

  card: {
    background: '#020617',
    borderRadius: 16,
    padding: 28,
    boxShadow: '0 30px 60px rgba(0,0,0,0.6)'
  },

  cardSecondary: {
    background: '#020617',
    borderRadius: 16,
    padding: 28,
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
  },

  cardTitle: {
    fontSize: 20,
    marginBottom: 10
  },

  cardText: {
    color: '#94a3b8',
    fontSize: 15,
    marginBottom: 18
  },

  primaryBtn: {
    background: '#22c55e',
    color: '#000',
    border: 'none',
    padding: '12px 20px',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 800,
    cursor: 'pointer'
  },

  secondaryBtn: {
    background: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    padding: '12px 20px',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer'
  },

  logoutBtn: {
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
