import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import auth from '../services/auth';

export default function SolveQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [code, setCode] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [language, setLanguage] = useState('python');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Run Code state
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // New state for submitting
  const [runResults, setRunResults] = useState(null); // { success, stdout, expected, error }

  // Tabs, Submission History
  const [activeTab, setActiveTab] = useState('problem'); // 'problem' | 'submissions'
  const [submissions, setSubmissions] = useState([]);

  // Modal State
  const [viewSubmission, setViewSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch question details
  useEffect(() => {
    auth.client
      .get(`/api/questions/${id}`)
      .then((res) => {
        setQuestion(res.data);
        if (res.data.supportedLanguages?.length) {
          setLanguage(res.data.supportedLanguages[0]);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Load submissions when tab changes to 'submissions'
  useEffect(() => {
    if (activeTab === 'submissions') {
      auth.client.get(`/api/questions/${id}/submissions`)
        .then(res => setSubmissions(res.data));
    }
  }, [activeTab, id]);

  const handleRun = async () => {
    if (question.type === 'CODING' && !code.trim()) {
      alert('Write some code before running.');
      return;
    }

    setIsRunning(true);
    setRunResults(null);

    // Dry Run (Verify Output)
    try {
      const res = await auth.client.post(`/api/questions/${id}/dry-run`, {
        code,
        language
      });
      setRunResults(res.data);
    } catch (err) {
      alert('Run failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setRunResults(null);

    try {
      const payload =
        question.type === 'MCQ'
          ? { answer: selectedOption }
          : { answer: code, language };

      const res = await auth.client.post(
        `/api/questions/${id}/submit`,
        payload
      );

      // Update UI with results
      setRunResults({
        ...res.data,
        isSubmission: true
      });

      // Refresh submissions if on that tab
      if (activeTab === 'submissions') {
        auth.client.get(`/api/questions/${id}/submissions`)
          .then(res => setSubmissions(res.data));
      }

    } catch (error) {
      alert('Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openSubmissionModal = (sub) => {
    setViewSubmission(sub);
    setIsModalOpen(true);
  };

  const closeSubmissionModal = () => {
    setViewSubmission(null);
    setIsModalOpen(false);
  };

  if (loading) return <div style={styles.loadingPage}>Loading...</div>;
  if (!question) return <div style={styles.loadingPage}>Question not found</div>;

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.headerTitle}>
          <button onClick={() => navigate(-1)} style={styles.backBtn}>←</button>
          <h2 style={{ margin: 0, color: '#f8fafc' }}>{question.title}</h2>
        </div>

        {/* TABS */}
        <div style={styles.tabs}>
          <button
            style={activeTab === 'problem' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('problem')}
          >
            Problem
          </button>
          <button
            style={activeTab === 'submissions' ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab('submissions')}
          >
            Submissions
          </button>
        </div>
      </div>

      {/* SUBMISSIONS TAB */}
      {activeTab === 'submissions' && (
        <div style={styles.submissionsContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Result</th>
                <th style={styles.th}>Language</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map(sub => (
                <tr key={sub._id} style={styles.tr}>
                  <td style={sub.status === 'SUCCESS' ? styles.success : styles.fail}>
                    {sub.status === 'SUCCESS' ? 'Accepted' : 'Wrong Answer'}
                  </td>
                  <td>{sub.language}</td>
                  <td style={{ color: '#94a3b8' }}>
                    {new Date(sub.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <button
                      onClick={() => openSubmissionModal(sub)}
                      style={styles.viewBtn}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {submissions.length === 0 && (
                <tr><td colSpan="4" style={{ padding: 20, textAlign: 'center', color: '#666' }}>No submissions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* PROBLEM TAB (Main UI) */}
      {activeTab === 'problem' && (
        <div style={styles.content}>
          {/* LEFT PANEL: Problem Statement */}
          <div style={styles.leftPanel}>
            <div style={styles.meta}>
              <span style={styles.tag}>Difficulty: {question.difficulty}</span>
            </div>

            {/* MCQ Options Display */}
            {question.type === 'MCQ' && (
              <div style={{ marginTop: 20 }}>
                {question.options.map((opt, i) => (
                  <div key={i} style={styles.option}>
                    <label>
                      <input
                        type="radio"
                        name="mcq"
                        value={opt.text}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        checked={selectedOption === opt.text}
                      />
                      {opt.text}
                    </label>
                  </div>
                ))}
              </div>
            )}

            <div style={styles.desc}>
              <p>{question.description}</p>
            </div>
          </div>

          {/* RIGHT PANEL: Editor */}
          <div style={styles.rightPanel}>
            <div style={styles.toolbar}>
              {question.type !== 'MCQ' && (
                <select
                  style={styles.select}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  {question.supportedLanguages?.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div style={styles.editorContainer}>
              {question.type === 'MCQ' ? (
                <div style={styles.placeholderRight}>Select an option on the left</div>
              ) : (
                <Editor
                  height="100%"
                  defaultLanguage={language}
                  language={language}
                  theme="vs-dark"
                  value={code}
                  onChange={(val) => setCode(val || '')}
                  options={{ minimap: { enabled: false }, fontSize: 14 }}
                />
              )}
            </div>

            {/* ACTION BAR */}
            <div style={styles.actionBar}>
              <div />
              <div style={styles.actionRight}>
                <button
                  onClick={handleRun}
                  disabled={isRunning || isSubmitting}
                  style={styles.runBtn}
                >
                  {isRunning ? 'Running...' : 'Run Code'}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isRunning || isSubmitting}
                  style={styles.submitBtn}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Code'}
                </button>
              </div>
            </div>

            {/* CONSOLE OUTPUT (Simplified) */}
            {runResults && (
              <div style={styles.console}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <h3 style={{
                    margin: 0,
                    marginRight: 10,
                    color: runResults.success ? '#4ade80' : '#f87171'
                  }}>
                    {runResults.success ? 'Success' : 'Failed'}
                  </h3>
                  {runResults.isSubmission && (
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>(Submission)</span>
                  )}
                </div>

                {/* Compilation Error or Execution Error */}
                {runResults.error && (
                  <div style={styles.outputBlock}>
                    <div style={styles.outputLabel}>Error</div>
                    <pre style={styles.stderr}>{runResults.error}</pre>
                    {runResults.stderr && <pre style={styles.stderr}>{runResults.stderr}</pre>}
                  </div>
                )}

                {/* Stdout Comparison */}
                {!runResults.error && (
                  <>
                    <div style={styles.outputBlock}>
                      <div style={styles.outputLabel}>{runResults.isSubmission ? 'Submission Result' : 'Your Output'}</div>
                      <pre style={styles.stdout}>{runResults.stdout ?? runResults.output}</pre>
                    </div>

                    {/* Only show Expected Output for Dry Run (when available) */}
                    {!runResults.isSubmission && runResults.expected !== undefined && (
                      <div style={styles.outputBlock}>
                        <div style={styles.outputLabel}>Expected Output</div>
                        <pre style={styles.pre}>{runResults.expected}</pre>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {isModalOpen && viewSubmission && (
        <div style={styles.modalOverlay} onClick={closeSubmissionModal}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                Submission Details <span style={styles.modalTag}>{viewSubmission.language}</span>
              </h2>
              <button style={styles.closeBtn} onClick={closeSubmissionModal}>×</button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Source Code</h3>
                <pre style={styles.codeBlock}>
                  <code>{viewSubmission.sourceCode || viewSubmission.selectedOption}</code>
                </pre>
              </div>

              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Execution Output</h3>
                <pre style={styles.outputBlock}>
                  {viewSubmission.output || '(No output recorded)'}
                </pre>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <div style={{
                ...styles.statusBadge,
                background: (viewSubmission.status === 'SUCCESS' || viewSubmission.status === 'success') ? '#22c55e20' : '#ff6b6b20',
                color: (viewSubmission.status === 'SUCCESS' || viewSubmission.status === 'success') ? '#22c55e' : '#ff6b6b',
              }}>
                Status: {viewSubmission.status}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  loadingPage: {
    height: '100vh',
    background: '#0f172a',
    color: '#94a3b8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'system-ui'
  },
  container: {
    display: 'flex',
    flexDirection: 'column', // Stack Header and Body
    height: '100vh',
    width: '100%',
    background: '#0f172a',
    color: '#e2e8f0',
    fontFamily: "'Inter', system-ui, sans-serif",
    overflow: 'hidden'
  },

  // LEFT PANEL
  leftPanel: {
    width: '50%',
    height: '100%', // Full height
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto', // Scroll content inside panel
    padding: '24px', // Add padding here since removed from container
    borderRight: '1px solid #1e293b',
    background: '#020617'
  },
  header: {
    padding: '16px 24px',
    borderBottom: '1px solid #1e293b',
    background: '#0f172a'
  },
  backBtn: {
    marginBottom: 12,
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '14px',
    padding: 0
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '600',
    color: '#f8fafc'
  },
  content: {
    flex: 1,
    display: 'flex', // Side-by-side for Left/Right panels
    overflow: 'hidden', // Let panels handle scroll
    padding: 0,
  },
  desc: {
    fontSize: '16px',
    lineHeight: '1.7',
    color: '#cbd5e1',
    whiteSpace: 'pre-wrap',
    marginBottom: '24px'
  },
  meta: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px'
  },
  tag: {
    fontSize: '12px',
    background: '#1e293b',
    padding: '4px 10px',
    borderRadius: '20px',
    color: '#94a3b8',
    fontWeight: '500'
  },
  mcqBox: {
    background: '#1e293b',
    padding: '20px',
    borderRadius: '8px'
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '12px',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '4px',
    transition: 'background 0.2s',
    ':hover': { background: '#334155' }
  },

  // RIGHT PANEL
  rightPanel: {
    width: '50%',
    height: '100%', // Full height
    display: 'flex',
    flexDirection: 'column',
    background: '#1e1e1e'
  },
  toolbar: {
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    borderBottom: '1px solid #333',
    background: '#1e1e1e'
  },
  langLabel: {
    fontSize: '14px',
    color: '#9ca3af',
    marginRight: '12px'
  },
  select: {
    background: '#2d2d2d',
    color: '#e5e5e5',
    border: '1px solid #444',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '13px'
  },
  editorContainer: {
    flex: 1,
    minHeight: 0 // Important for nested flex scroll
  },
  placeholderRight: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#64748b'
  },

  // ACTION BAR
  actionBar: {
    padding: '12px 20px',
    background: '#1e1e1e', // Match editor bg or slightly lighter
    borderTop: '1px solid #333',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  checkboxLabel: {
    fontSize: '13px',
    color: '#9ca3af',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer'
  },
  actionRight: {
    display: 'flex',
    gap: '12px'
  },
  runBtn: {
    background: '#334155',
    color: '#f8fafc',
    border: '1px solid #475569',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  submitBtn: {
    background: '#22c55e',
    color: '#0f172a',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },

  // CUSTOM INPUT AREA
  customInputArea: {
    padding: '16px',
    background: '#151515',
    borderTop: '1px solid #333',
    height: '140px',
    display: 'flex',
    flexDirection: 'column'
  },
  panelTitle: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#9ca3af',
    marginBottom: '8px'
  },
  textArea: {
    flex: 1,
    background: '#2d2d2d',
    border: '1px solid #444',
    color: '#e5e5e5',
    borderRadius: '6px',
    padding: '10px',
    fontFamily: 'monospace',
    resize: 'none',
    outline: 'none'
  },

  // CONSOLE (OUTPUT)
  console: {
    background: '#151515',
    borderTop: '1px solid #333',
    maxHeight: '300px',
    overflowY: 'auto',
    padding: '16px'
  },
  consoleHeader: {
    marginBottom: '12px',
    fontSize: '16px',
    fontWeight: '600'
  },
  outputBlock: {
    marginBottom: '16px'
  },
  outputLabel: {
    fontSize: '12px',
    color: '#64748b',
    marginBottom: '4px'
  },
  pre: {
    background: '#2d2d2d',
    padding: '12px',
    borderRadius: '6px',
    color: '#e5e5e5',
    fontFamily: 'monospace',
    fontSize: '13px',
    margin: 0,
    whiteSpace: 'pre-wrap'
  },
  submissionResult: {
    padding: '12px',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px'
  },
  metrics: {
    display: 'flex',
    gap: '20px',
    marginTop: '8px',
    color: '#cbd5e1',
    fontSize: '14px'
  },
  // TABS & SUBMISSIONS
  tabs: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center'
  },
  tab: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '10px 0',
    borderBottom: '2px solid transparent'
  },
  activeTab: {
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    padding: '10px 0',
    borderBottom: '2px solid #22c55e'
  },
  submissionsContainer: {
    padding: '30px',
    maxWidth: '1000px',
    margin: '0 auto',
    color: '#fff'
  },
  // TABLES
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '20px'
  },
  th: {
    textAlign: 'left',
    padding: '12px 0',
    borderBottom: '1px solid #334155',
    color: '#cbd5e1',
    fontSize: '14px'
  },
  tr: {
    borderBottom: '1px solid #1e293b'
  },
  success: {
    color: '#4ade80', // green
    fontWeight: '600',
    padding: '12px 0'
  },
  fail: {
    color: '#f87171', // red
    fontWeight: '600',
    padding: '12px 0'
  },
  // VIEW BUTTON
  viewBtn: {
    background: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    padding: '4px 10px',
    borderRadius: 6,
    fontSize: 12,
    cursor: 'pointer'
  },
  // CONSOLE OUTPUT
  consoleTitle: {
    color: '#cbd5e1',
    fontSize: '14px',
    marginBottom: '8px',
    marginTop: 0
  },
  successTitle: {
    color: '#4ade80',
    fontSize: '14px',
    marginBottom: '8px',
    marginTop: 0
  },
  failTitle: {
    color: '#f87171',
    fontSize: '14px',
    marginBottom: '8px',
    marginTop: 0
  },
  stdout: {
    color: '#e2e8f0',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap',
    fontSize: '13px',
    background: '#334155',
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '10px'
  },
  stderr: {
    color: '#fca5a5',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap',
    fontSize: '13px',
    background: '#450a0a',
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '10px'
  },
  ciTextarea: {
    width: '100%',
    minHeight: '80px',
    background: '#2d2d2d',
    border: '1px solid #444',
    color: '#e5e5e5',
    borderRadius: '6px',
    padding: '10px',
    fontFamily: 'monospace',
    resize: 'vertical',
    outline: 'none'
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
