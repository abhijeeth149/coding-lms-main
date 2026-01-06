import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await auth.client.get('/api/admin/students');
      setStudents(res.data);
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const openStudent = async (student) => {
    setSelectedStudent(student);
    const res = await auth.client.get(
      `/api/admin/submissions/${student.id}`
    );
    setSubmissions(res.data);
  };

  const resetStudent = async (id) => {
    if (!window.confirm('Reset all submissions?')) return;
    await auth.client.delete(`/api/admin/reset/${id}`);
    setSelectedStudent(null);
    loadStudents();
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1>Admin Dashboard</h1>

        <div style={styles.nav}>
          <button onClick={() => navigate('/admin/questions')} style={btn}>
            Manage Questions
          </button>
          <button onClick={() => navigate('/admin/analytics')} style={btn}>
            Analytics
          </button>
        </div>
      </div>

      {/* STUDENTS */}
      <div style={styles.card}>
        <h3>Students</h3>

        {loading && <p>Loading…</p>}

        {!loading && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Total</th>
                <th>Languages</th>
                <th>Success %</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.name || '-'}</td>
                  <td>{s.email}</td>
                  <td>{s.totalSubmissions}</td>
                  <td>{s.languagesUsed.join(', ')}</td>
                  <td>{s.accuracy.successRate}%</td>
                  <td>
                    <button onClick={() => openStudent(s)} style={btnSmall}>
                      View
                    </button>
                    <button
                      onClick={() => resetStudent(s.id)}
                      style={{ ...btnSmall, background: '#7c2d12' }}
                    >
                      Reset
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* SUBMISSIONS */}
      {selectedStudent && (
        <div style={styles.card}>
          <h3>
            Submissions — {selectedStudent.name || selectedStudent.email}
          </h3>

          {submissions.map((sub) => (
            <div key={sub._id} style={styles.sub}>
              <div style={styles.subHeader}>
                <span>
                  {sub.language} | Exit {sub.exitCode} |{' '}
                  {new Date(sub.createdAt).toLocaleString()}
                </span>

                <button
                  onClick={async () => {
                    if (!window.confirm('Delete submission?')) return;
                    await auth.client.delete(
                      `/api/admin/submissions/${sub._id}`
                    );
                    setSubmissions((prev) =>
                      prev.filter((s) => s._id !== sub._id)
                    );
                  }}
                  style={btnDelete}
                >
                  Delete
                </button>
              </div>

              <pre style={styles.code}>{sub.sourceCode}</pre>
            </div>
          ))}
        </div>
      )}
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
    background: '#020617',
    color: '#fff',
    padding: 30,
    fontFamily: 'system-ui'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  nav: {
    display: 'flex',
    gap: 10
  },
  card: {
    background: '#020617',
    padding: 20,
    borderRadius: 14,
    marginBottom: 30,
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  sub: {
    borderTop: '1px solid #1e293b',
    padding: '12px 0'
  },
  subHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 13,
    color: '#94a3b8'
  },
  code: {
    background: '#1e1e1e',
    padding: 12,
    marginTop: 8,
    fontSize: 12,
    whiteSpace: 'pre-wrap'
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

const btn = {
  background: '#22c55e',
  border: 'none',
  padding: '8px 14px',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 700
};

const btnSmall = {
  background: '#2563eb',
  border: 'none',
  padding: '4px 10px',
  borderRadius: 6,
  color: '#fff',
  marginRight: 6,
  cursor: 'pointer',
  fontSize: 12
};

const btnDelete = {
  background: '#7f1d1d',
  border: 'none',
  color: '#fff',
  padding: '4px 10px',
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 12
};
