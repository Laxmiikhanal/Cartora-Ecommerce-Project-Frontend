import React from 'react';
import { useLocation } from 'react-router-dom';
import AuthSlider from '../components/auth/AuthSlider';

export default function AuthPage() {
  const location = useLocation();
  const mode = location.pathname === '/register' ? 'register' : 'login';

  return <AuthSlider mode={mode} />;
}
