import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useNavigate } from 'react-router-dom';
import auth from '../services/auth';

export default function StudentEditor() {
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('c');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // RUN ONLY
  const handleRun = async () => {
    if (!code.trim()) {
      setOutput('⚠️ Write some code before running.');
      return;
    }

    setIsRunning(true);
    setOutput('⏳ Running...');

    try {
      const res = await auth.client.post('/api/run', {
        language,
        source: code,
        stdin: ''
      });

      if (res.data.exitCode !== 0) {
        setOutput(`❌ Error:\n${res.data.stderr || res.data.stdout}`);
      } else {
        setOutput(res.data.stdout || '✅ Program executed successfully.');
      }
    } catch (err) {
      setOutput('❌ Failed to run code.');
    } finally {
      setIsRunning(false);
    }
  };

  // SUBMIT (RUN + SAVE)
  const handleSubmit = async () => {
    if (!code.trim()) {
      setOutput('⚠️ Write some code before submitting.');
      return;
    }

    setIsSubmitting(true);
    setOutput('📤 Submitting...');

    try {
      const res = await auth.client.post('/api/submit', {
        language,
        source: code,
        stdin: ''
      });

      if (res.data.exitCode !== 0) {
        setOutput(`❌ Error:\n${res.data.stderr || res.data.stdout}`);
      } else {
        setOutput(
          `✅ Submitted successfully!\n\n${res.data.stdout || ''}`
        );
      }
    } catch (err) {
      setOutput('❌ Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#1e1e1e',
        fontFamily: 'sans-serif'
      }}
    >
      {/* TOP BAR */}
      <div
        style={{
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          backgroundColor: '#2d2d2d',
          borderBottom: '1px solid #333'
        }}
      >
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: 'none',
            fontSize: '14px'
          }}
        >
          <option value="c">C</option>
          <option value="cpp">C++</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="javascript">JavaScript</option>
          <option value="go">Go</option>
        </select>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleRun}
            disabled={isRunning}
            style={{
              backgroundColor: '#3b82f6',
              color: '#fff',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            ▶ {isRunning ? 'Running...' : 'Run'}
          </button>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            style={{
              backgroundColor: '#22c55e',
              color: '#000',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            ⬆ {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, display: 'flex' }}>
        <div style={{ flex: 1, borderRight: '1px solid #333' }}>
          <Editor
            height="100%"
            theme="vs-dark"
            language={
              language === 'c' || language === 'cpp' ? 'cpp' : language
            }
            value={code}
            onChange={(v) => setCode(v || '')}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              automaticLayout: true
            }}
          />
        </div>

        <div
          style={{
            width: '40%',
            backgroundColor: '#252526',
            padding: '12px',
            color: '#e5e5e5',
            fontFamily: 'monospace',
            fontSize: '13px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap'
          }}
        >
          {output || 'Output will appear here...'}
        </div>
      </div>

      {/* BACK */}
      <button
        onClick={() => navigate('/student')}
        style={{
          position: 'fixed',
          bottom: '16px',
          left: '16px',
          backgroundColor: '#2d2d2d',
          color: '#e5e5e5',
          border: '1px solid #444',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          cursor: 'pointer'
        }}
      >
        ← Back to Dashboard
      </button>
    </div>
  );
}