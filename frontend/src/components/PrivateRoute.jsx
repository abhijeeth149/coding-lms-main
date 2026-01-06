import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import auth from '../services/auth';

/**
 * PrivateRoute
 * - Protects routes using JWT + role
 * - Redirects users safely based on role
 */
export default function PrivateRoute({ children, allowedRole }) {
  const location = useLocation();
  const user = auth.getUser();
  const token = auth.getToken();

  // Not logged in → login
  if (!user || !token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Role mismatch → redirect to correct dashboard
  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/student'}
        replace
      />
    );
  }

  return children;
}