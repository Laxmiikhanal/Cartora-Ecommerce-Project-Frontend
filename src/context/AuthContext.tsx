import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';
import { User } from '../types';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import type { AxiosError } from 'axios';

interface AuthResponse {
  token?: string;
  tempToken?: string;
  requiresMfa?: boolean;
  setupMfa?: boolean;
  user?: User;
}

interface ApiErrorResponse {
  message?: string;
}

interface CaptchaInput {
  captchaToken: string;
  captchaAnswer: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
  completeSession: (token: string, user: User) => void;
  sessionTimeout: number | null;
  resendVerification: (email: string) => Promise<void>;
  login: (email: string, password: string, captcha: CaptchaInput, mfaToken?: string) => Promise<AuthResponse>;
  register: (name: string, email: string, password: string, captcha: CaptchaInput) => Promise<AuthResponse>;
  logout: () => void;
  forgotPassword: (email: string, captcha: CaptchaInput) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('token');
    const saved = localStorage.getItem('user');
    if (!token || !saved) {
      return null;
    }

    return JSON.parse(saved);
  });
  
  const updateUser = (userData: Partial<User>) => {
    setUser(prev => {
      const nextUser = prev ? { ...prev, ...userData } : null;
      if (nextUser) {
        localStorage.setItem('user', JSON.stringify(nextUser));
      }
      return nextUser;
    });
  };
  const completeSession = (token: string, nextUser: User) => {
    localStorage.setItem('token', token);
    localStorage.removeItem('tempAuthToken');
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  };
  const [loading, setLoading] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState<number | null>(null);
  const navigate = useNavigate();

  // Session timeout handler
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const resetTimeout = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (user) {
        timeoutId = setTimeout(() => {
          logout();
          toast.error('Session expired. Please login again.');
          navigate('/login');
        }, 30 * 60 * 1000); // 30 minutes
      }
    };

    // Reset timeout on user activity
    const handleActivity = () => {
      resetTimeout();
    };

    if (user) {
      resetTimeout();
      window.addEventListener('mousemove', handleActivity);
      window.addEventListener('keydown', handleActivity);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [user, navigate]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      localStorage.removeItem('user');
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } 
    setLoading(false);
  };

  const login = async (email: string, password: string, captcha: CaptchaInput, mfaToken?: string) => {
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', { email, password, mfaToken, ...captcha });

      // Clear any existing tokens
      localStorage.removeItem('token');
      localStorage.removeItem('tempAuthToken');

      if (data.requiresMfa) {
        return { requiresMfa: true };
      }
      
      if (data.setupMfa) {
        // Store temporary token for MFA setup only
        localStorage.setItem('tempAuthToken', data.tempToken);
        return { setupMfa: true };
      }
      
      if (!data.token) {
        throw new Error('No token received from server');
      }
      
      completeSession(data.token, data.user);
      toast.success('Logged in successfully');
      return data;
    } catch (error: unknown) {
      const errorMessage =
        (error as AxiosError<ApiErrorResponse>).response?.data?.message || 'Login failed';
      toast.error(errorMessage);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string, captcha: CaptchaInput) => {
    try {
      const { data } = await api.post<AuthResponse>('/auth/register', { name, email, password, ...captcha });
      if (data.user && data.token) {
        completeSession(data.token, data.user);
      }
      toast.success('Registration successful! Please check your email to verify your account.');
      return data;
    } catch (error: unknown) {
      toast.error((error as AxiosError<ApiErrorResponse>).response?.data?.message || 'Registration failed');
      throw error;
    }
  };

  const resendVerification = async (email: string) => {
    try {
      await api.post('/auth/resend-verification', { email });
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error: unknown) {
      toast.error(
        (error as AxiosError<ApiErrorResponse>).response?.data?.message ||
          'Failed to resend verification email'
      );
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tempAuthToken');
    localStorage.removeItem('lastActive');
    localStorage.removeItem('user');
    setUser(null);
    setSessionTimeout(null);
    toast.success('Logged out successfully');
    navigate('/');
  };

  const forgotPassword = async (email: string, captcha: CaptchaInput) => {
    try {
      await api.post('/auth/forgot-password', { email, ...captcha });
      toast.success('Password reset email sent');
    } catch (error: unknown) {
      toast.error(
        (error as AxiosError<ApiErrorResponse>).response?.data?.message ||
          'Failed to send reset email'
      );
      throw error;
    }
  };

  const resetPassword = async (token: string, password: string) => {
    try {
      await api.post('/auth/reset-password', { token, password });
      toast.success('Password reset successfully');
    } catch (error: unknown) {
      toast.error(
        (error as AxiosError<ApiErrorResponse>).response?.data?.message ||
          'Failed to reset password'
      );
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      updateUser,
      completeSession,
      login, 
      register,
      resendVerification,
      logout, 
      forgotPassword, 
      resetPassword,
      sessionTimeout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
