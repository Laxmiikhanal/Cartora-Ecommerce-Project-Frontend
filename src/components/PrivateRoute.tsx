import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canAccessAdmin } from '../lib/permissions';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export default function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const tempToken = localStorage.getItem('tempAuthToken');
  const token = localStorage.getItem('token');
  const redirectTarget = `${location.pathname}${location.search}`;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  // If user has a tempToken, they need to complete 2FA setup
  if (tempToken) {
    return <Navigate to="/setup-mfa" state={{ from: location }} replace />;
  }

  if (!user || !token) {
    localStorage.removeItem('user');
    // Store the attempted path for redirect after login
    localStorage.setItem('redirectPath', redirectTarget);
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirectTarget)}`} state={{ from: location }} replace />;
  }

  if (!user.isEmailVerified) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tempAuthToken');
    localStorage.setItem('redirectPath', redirectTarget);
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  if (!user.mfaEnabled) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tempAuthToken');
    localStorage.setItem('redirectPath', redirectTarget);
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  if (location.pathname.startsWith('/admin') && !canAccessAdmin(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
