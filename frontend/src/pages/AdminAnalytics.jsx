import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function AdminAnalytics() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await auth.client.get(
        '/api/admin/analytics/students'
      );
      setStudents(res.data);
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <h1>Admin Analytics</h1>
      <p style={styles.subtitle}>
        Student‑wise performance overview
      </p>

      {loading && <p style={styles.muted}>Loading analytics…</p>}

      {!loading && students.length === 0 && (
        <p style={styles.muted}>No analytics data</p>
      )}

      {!loading && students.length > 0 && (
        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Attempts</th>
                <th>Solved</th>
                <th>Accuracy</th>
                <th>Lang Solved</th>
                <th>DSA Solved</th>
                <th>Total Score</th>
              </tr>
            </thead>

            <tbody>
              {students.map((s) => (
                <tr key={s.studentId}>
                  <td>{s.name || '-'}</td>
                  <td>{s.email}</td>
                  <td>{s.totalAttempts}</td>
                  <td>{s.solved}</td>
                  <td>
                    <span
                      style={{
                        color:
                          s.accuracy >= 70
                            ? '#22c55e'
                            : '#facc15'
                      }}
                    >
                      {s.accuracy}%
                    </span>
                  </td>
                  <td>{s.languageSolved}</td>
                  <td>{s.dsaSolved}</td>
                  <td>{s.totalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
    color: '#ffffff',
    padding: 30,
    fontFamily: 'system-ui'
  },
  subtitle: {
    color: '#94a3b8',
    marginBottom: 24
  },
  muted: {
    color: '#94a3b8'
  },
  card: {
    background: '#020617',
    borderRadius: 16,
    boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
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
