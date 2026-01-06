import axios from 'axios';

/**
 * Backend base URL
 * MUST match backend port (5000)
 */
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Storage keys
 */
const TOKEN_KEY = 'ide_lms_token';
const USER_KEY = 'ide_lms_user';

/**
 * Save token + user after login/register
 */
const save = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  client.defaults.headers.common.Authorization = `Bearer ${token}`;
};

/**
 * Clear auth (logout)
 */
const clear = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  delete client.defaults.headers.common.Authorization;
};

/**
 * Get token
 */
const getToken = () => localStorage.getItem(TOKEN_KEY);

/**
 * Get logged-in user
 */
const getUser = () => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

/**
 * Register (STUDENT ONLY)
 */
const register = ({ name, email, password }) => {
  return client.post('/api/auth/register', {
    name,
    email,
    password,
  });
};

/**
 * Login
 */
const login = ({ email, password }) => {
  return client.post('/api/auth/login', {
    email,
    password,
  });
};

/**
 * Initialize auth header on page refresh
 */
const init = () => {
  const token = getToken();
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
};

init();

export default {
  client,
  save,
  clear,
  getToken,
  getUser,
  register,
  login,
};
