import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';

import StudentDashboard from './pages/StudentDashboard';
import StudentEditor from './pages/StudentEditor';
import StudentHistory from './pages/StudentHistory';
import SolveQuestion from './pages/SolveQuestion';

import Languages from './pages/Languages';
import LanguageQuestions from './pages/LanguageQuestions';
import DSA from './pages/DSA';
import DSAQuestions from './pages/DSAQuestions';

import AdminDashboard from './pages/AdminDashboard';
import AdminQuestions from './pages/AdminQuestions';
import AdminQuestionEdit from './pages/AdminQuestionEdit';
import AdminAnalytics from './pages/AdminAnalytics';

import PrivateRoute from './components/PrivateRoute';
import './App.css';

export default function App() {
  return (
    <Routes>
      {/* ================= PUBLIC ================= */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= STUDENT ================= */}
      <Route
        path="/student"
        element={
          <PrivateRoute allowedRole="student">
            <StudentDashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/student/editor"
        element={
          <PrivateRoute allowedRole="student">
            <StudentEditor />
          </PrivateRoute>
        }
      />

      <Route
        path="/student/history"
        element={
          <PrivateRoute allowedRole="student">
            <StudentHistory />
          </PrivateRoute>
        }
      />

      {/* ✅ FIXED ROUTE (SINGULAR) */}
      <Route
        path="/student/solve/:id"
        element={
          <PrivateRoute allowedRole="student">
            <SolveQuestion />
          </PrivateRoute>
        }
      />

      {/* ================= LANGUAGES ================= */}
      <Route
        path="/student/languages"
        element={
          <PrivateRoute allowedRole="student">
            <Languages />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/languages/:lang"
        element={
          <PrivateRoute allowedRole="student">
            <LanguageQuestions />
          </PrivateRoute>
        }
      />

      {/* ================= DSA ================= */}
      <Route
        path="/student/dsa"
        element={
          <PrivateRoute allowedRole="student">
            <DSA />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/dsa/:topic"
        element={
          <PrivateRoute allowedRole="student">
            <DSAQuestions />
          </PrivateRoute>
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin"
        element={
          <PrivateRoute allowedRole="admin">
            <AdminDashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/questions"
        element={
          <PrivateRoute allowedRole="admin">
            <AdminQuestions />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/questions/new"
        element={
          <PrivateRoute allowedRole="admin">
            <AdminQuestionEdit />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/questions/:id/edit"
        element={
          <PrivateRoute allowedRole="admin">
            <AdminQuestionEdit />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin/analytics"
        element={
          <PrivateRoute allowedRole="admin">
            <AdminAnalytics />
          </PrivateRoute>
        }
      />

      {/* ================= FALLBACK ================= */}
      <Route
        path="*"
        element={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#020617',
              color: '#94a3b8',
              fontFamily: 'system-ui'
            }}
          >
            404 — Page Not Found
          </div>
        }
      />
    </Routes>
  );
}
