import axios from 'axios';
import { toast } from 'react-hot-toast';
import { canAccessAdmin } from './permissions';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// List of endpoints that require admin role
const adminEndpoints = [
  '/admin/users',
  '/admin/activity',
  '/admin/blogs',
  '/admin/security',
  '/admin/stats'
];

// Request interceptor for API calls
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const tempToken = localStorage.getItem('tempAuthToken');
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  // Check if endpoint requires admin role
  const isAdminEndpoint = adminEndpoints.some(endpoint => config.url?.startsWith(endpoint));
  if (isAdminEndpoint && !canAccessAdmin(user)) {
    throw new Error('Admin access required');
  }

  if (token || tempToken) {
    const authToken = token || tempToken;
    config.headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  // Don't set Content-Type for FormData (file uploads)
  if (config.data instanceof FormData) {
    config.headers['Content-Type'] = 'multipart/form-data';
  }
  
  return config;
});

// Response interceptor for API calls
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      // Handle specific error cases
      const status = error.response.status;
      const isPublicRoute = [
        '/blogs',
        '/auth/captcha',
        '/auth/login',
        '/auth/register',
        '/auth/me',
        '/auth/forgot-password',
        '/auth/reset-password',
        '/auth/resend-verification',
        '/auth/mfa/enable',
        '/auth/mfa/verify',
      ].some(route => error.config.url.includes(route));

      // Handle auth failures once and stop duplicate toast cascades
      if (status === 401 && !isPublicRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('tempAuthToken');
        localStorage.removeItem('user');

        if (!window.location.pathname.includes('/login')) {
          const redirectTarget = `${window.location.pathname}${window.location.search}`;
          localStorage.setItem('redirectPath', redirectTarget);
          toast.error(error.response.data.message || 'Please log in to continue', {
            id: 'auth-required',
          });
          window.location.href = `/login?redirect=${encodeURIComponent(redirectTarget)}`;
        }

        return Promise.reject(error);
      }

      if (
        status === 403 &&
        !isPublicRoute &&
        (error.response.data?.emailVerificationRequired || error.response.data?.setupMfaRequired)
      ) {
        localStorage.removeItem('token');
        localStorage.removeItem('tempAuthToken');
        localStorage.removeItem('user');

        if (!window.location.pathname.includes('/login')) {
          const redirectTarget = `${window.location.pathname}${window.location.search}`;
          localStorage.setItem('redirectPath', redirectTarget);
          toast.error(error.response.data.message || 'Complete account security setup to continue.', {
            id: 'auth-security-required',
          });
          window.location.href = `/login?redirect=${encodeURIComponent(redirectTarget)}`;
        }

        return Promise.reject(error);
      }

      switch (error.response.status) {
        case 403:
          toast.error('You do not have permission to perform this action');
          break;
        case 429:
          toast.error(error.response.data.message || 'Too many requests. Please try again later.', {
            id: `rate-limit:${error.config?.url || 'global'}`,
          });
          break;
        default:
          if (!isPublicRoute || status !== 401) {
            toast.error(error.response.data.message || 'An error occurred');
          }
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

export default api;
