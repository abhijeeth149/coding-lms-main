import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import auth from '../services/auth';
import logo from '../assets/IMG_1580.JPG'; // make sure this exists

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);

    try {
      // ✅ Do NOT send role from frontend
      const res = await auth.register({ name, email, password });
      const { token, user } = res.data;

      auth.save(token, user);
      nav('/student');
    } catch (error) {
      setErr(error.response?.data?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo + Brand */}
        <img src={logo} alt="RuleTrainers" style={styles.logo} />
        <div style={styles.brand}>RuleTrainers</div>

        <h1 style={styles.title}>Create Account</h1>
        <p style={styles.subtitle}>Start your learning journey</p>

        <form onSubmit={submit}>
          <input
            style={styles.input}
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            style={styles.input}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {err && <div style={styles.error}>{err}</div>}

          <button style={styles.button} disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <div style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ================== STYLES (DO NOT REMOVE) ================== */

const styles = {
  page: {
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at top, #0f172a, #020617)',
    fontFamily: 'system-ui'
  },

  card: {
    width: '100%',
    maxWidth: '420px',
    background: '#020617',
    padding: '40px',
    borderRadius: '18px',
    boxShadow: '0 50px 100px rgba(0,0,0,0.8)',
    textAlign: 'center',
    animation: 'fadeSlide 0.6s ease-out'
  },

  logo: {
    width: '90px',
    marginBottom: '6px'
  },

  brand: {
    color: '#22c55e',
    fontWeight: '800',
    fontSize: '20px',
    letterSpacing: '0.6px',
    marginBottom: '22px'
  },

  title: {
    color: '#ffffff',
    marginBottom: '6px'
  },

  subtitle: {
    color: '#94a3b8',
    marginBottom: '26px',
    fontSize: '14px'
  },

  input: {
    width: '100%',
    padding: '14px',
    marginBottom: '14px',
    borderRadius: '10px',
    border: '1px solid #1e293b',
    background: '#020617',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none'
  },

  button: {
    width: '100%',
    padding: '14px',
    background: '#22c55e',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '800',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'background 0.2s ease'
  },

  error: {
    background: '#3b1f1f',
    color: '#ff6b6b',
    padding: '10px',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '12px'
  },

  footer: {
    marginTop: '20px',
    fontSize: '14px',
    color: '#94a3b8'
  },

  link: {
    color: '#22c55e',
    textDecoration: 'none',
    fontWeight: '600'
  }
};