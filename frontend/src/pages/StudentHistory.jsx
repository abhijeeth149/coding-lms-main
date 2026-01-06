import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function StudentHistory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const navigate = useNavigate();

  // Fetch history
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [freeRes, questionsRes] = await Promise.all([
          auth.client.get('/api/submissions/me/all'),
          auth.client.get('/api/submissions/questions')
        ]);

        // Normalize Free Coding Submissions
        const freeItems = freeRes.data.map(i => ({
          ...i,
          type: 'FREE',
          status: i.metrics?.success ? 'SUCCESS' : 'FAILED',
          displayTitle: 'Free Coding',
          code: i.sourceCode,
          output: i.stdout, // Free submissions use stdout
        }));

        // Normalize Question Submissions
        const qItems = questionsRes.data.map(i => ({
          ...i,
          type: 'QUESTION',
          displayTitle: i.question?.title || 'Unknown Question',
          code: i.sourceCode || i.selectedOption, // selectedOption if MCQ
          // i.output is now available from backend
        }));

        setItems([...freeItems, ...qItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Delete submission
  const handleDelete = async (id) => {
    const ok = window.confirm('Delete this submission?');
    if (!ok) return;

    await auth.client.delete(`/api/submissions/${id}`);
    setItems((prev) => prev.filter((i) => i._id !== id));
  };

  const openModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setIsModalOpen(false);
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>Submission History</h1>
        <p style={styles.subtitle}>
          All code submissions you have made
        </p>
      </div>

      {/* HISTORY LIST */}
      <div style={styles.card}>
        {loading && <p style={styles.muted}>Loading…</p>}

        {!loading && items.length === 0 && (
          <p style={styles.muted}>No submissions found.</p>
        )}

        {!loading &&
          items.map((item) => (
            <div key={item._id} style={styles.row}>
              <div style={styles.left}>
                <div style={styles.lang}>
                  {item.language.toUpperCase()}
                  <span style={styles.tag}>{item.type}</span>
                </div>

                <div style={styles.titleText}>
                  {item.displayTitle}
                </div>

                <div
                  style={{
                    ...styles.status,
                    color:
                      item.status === 'success' || item.status === 'SUCCESS'
                        ? '#22c55e'
                        : '#ff6b6b'
                  }}
                >
                  {item.status}
                </div>

                <div style={styles.time}>
                  {new Date(item.createdAt).toLocaleString()}
                </div>
              </div>

              <div style={styles.actions}>
                <button
                  onClick={() => openModal(item)}
                  style={styles.openBtn}
                >
                  View Code
                </button>

                <button
                  onClick={() => handleDelete(item._id)}
                  style={styles.deleteBtn}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>

      {/* VIEW MODAL */}
      {isModalOpen && selectedItem && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {selectedItem.displayTitle} <span style={styles.modalTag}>{selectedItem.language}</span>
              </h2>
              <button style={styles.closeBtn} onClick={closeModal}>×</button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Source Code</h3>
                <pre style={styles.codeBlock}>
                  <code>{selectedItem.code}</code>
                </pre>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Execution Output</h3>
                <pre style={styles.outputBlock}>
                  {selectedItem.output || '(No output recorded)'}
                </pre>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <div style={{
                ...styles.statusBadge,
                background: (selectedItem.status === 'SUCCESS' || selectedItem.status === 'success') ? '#22c55e20' : '#ff6b6b20',
                color: (selectedItem.status === 'SUCCESS' || selectedItem.status === 'success') ? '#22c55e' : '#ff6b6b',
              }}>
                Status: {selectedItem.status}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BACK */}
      <button
        onClick={() => navigate('/student')}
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
    background: 'radial-gradient(circle at top, #0f172a, #020617)',
    color: '#ffffff',
    fontFamily: 'system-ui',
    padding: '40px 24px'
  },

  header: {
    maxWidth: 1100,
    margin: '0 auto 30px'
  },

  title: {
    fontSize: 28,
    marginBottom: 6
  },

  subtitle: {
    color: '#94a3b8',
    fontSize: 15
  },

  card: {
    maxWidth: 1100,
    margin: '0 auto',
    background: '#020617',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
    animation: 'fadeSlide 0.4s ease-out'
  },

  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid #1e293b'
  },

  left: {
    display: 'flex',
    gap: 16,
    alignItems: 'center'
  },

  lang: {
    fontWeight: 800,
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    width: 140
  },

  tag: {
    fontSize: 10,
    background: '#334155',
    padding: '2px 6px',
    borderRadius: 4,
    color: '#cbd5e1'
  },

  titleText: {
    color: '#e2e8f0',
    fontWeight: 600,
    flex: 1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 300
  },

  status: {
    fontSize: 13,
    fontWeight: 600,
    textTransform: 'capitalize'
  },

  time: {
    fontSize: 12,
    color: '#64748b'
  },

  actions: {
    display: 'flex',
    gap: 10
  },

  openBtn: {
    background: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer'
  },

  deleteBtn: {
    background: '#3b1f1f',
    color: '#ff6b6b',
    border: 'none',
    padding: '6px 14px',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer'
  },

  muted: {
    color: '#64748b',
    fontSize: 14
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
  },

  // MODAL STYLES
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: 20
  },
  modalContent: {
    background: '#1e293b',
    borderRadius: 12,
    width: '100%',
    maxWidth: '800px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #334155'
  },
  modalHeader: {
    padding: '20px',
    borderBottom: '1px solid #334155',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#f1f5f9',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  modalTag: {
    fontSize: '12px',
    background: '#3b82f6',
    padding: '2px 8px',
    borderRadius: '4px',
    color: 'white',
    fontWeight: '500'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '0 4px'
  },
  modalBody: {
    padding: '20px',
    overflowY: 'auto',
    flex: 1
  },
  section: {
    marginBottom: '24px'
  },
  sectionTitle: {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#94a3b8',
    marginBottom: '8px',
    fontWeight: '600'
  },
  codeBlock: {
    background: '#0f172a',
    padding: '16px',
    borderRadius: '8px',
    overflowX: 'auto',
    fontFamily: 'monospace',
    border: '1px solid #334155',
    margin: 0
  },
  outputBlock: {
    background: '#020617',
    padding: '16px',
    borderRadius: '8px',
    overflowX: 'auto',
    fontFamily: 'monospace',
    color: '#e2e8f0',
    border: '1px solid #334155',
    margin: 0,
    whiteSpace: 'pre-wrap'
  },
  modalFooter: {
    padding: '16px 20px',
    borderTop: '1px solid #334155',
    display: 'flex',
    justifyContent: 'flex-end'
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '14px'
  }
};