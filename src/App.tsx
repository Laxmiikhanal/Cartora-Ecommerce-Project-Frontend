import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Verify2FA from './pages/Verify2FA';
import VerifyEmail from './pages/VerifyEmail';
import UserHome from './pages/UserHome';
import SetupMFA from './pages/SetupMFA';
import { AuthProvider } from './context/AuthContext';
import About from './pages/About';
import Profile from './pages/Profile';
import WriteBlog from './pages/WriteBlog';
import PublicHome from './pages/PublicHome';
import Explore from './pages/Explore';
import AdminDashboard from './pages/AdminDashboard';
import BlogView from './pages/BlogView';
import EditBlog from './pages/EditBlog';
import StoriesPage from './pages/StoriesPage';
import BookmarksPage from './pages/BookmarksPage';
import LikesPage from './pages/LikesPage';
import CommentsPage from './pages/CommentsPage';
import StatsPage from './pages/StatsPage';
import SecurityPage from './pages/SecurityPage';
import SettingsPage from './pages/SettingsPage';
import AppToaster from './components/ui/AppToaster';
import { ConfirmDialogProvider } from './context/ConfirmDialogContext';
import PublicRoute from './components/PublicRoute';
import PrivateRoute from './components/PrivateRoute';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import AdminLayout from './layouts/AdminLayout';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ConfirmDialogProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<PublicHome />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/about" element={<About />} />
              <Route path="/blogs/:id" element={<BlogView />} />
            </Route>

            <Route element={<AuthLayout />}>
              <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><AuthPage /></PublicRoute>} />
              <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
              <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />
              <Route path="/verify-2fa" element={<Verify2FA />} />
              <Route path="/verify-email/:token" element={<VerifyEmail />} />
              <Route path="/setup-mfa" element={<SetupMFA />} />
            </Route>

            <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
              <Route path="/dashboard" element={<UserHome />} />
              <Route path="/dashboard/stories" element={<StoriesPage />} />
              <Route path="/dashboard/bookmarks" element={<BookmarksPage />} />
              <Route path="/dashboard/write" element={<WriteBlog />} />
              <Route path="/dashboard/likes" element={<LikesPage />} />
              <Route path="/dashboard/comments" element={<CommentsPage />} />
              <Route path="/dashboard/stats" element={<StatsPage />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/security" element={<SecurityPage />} />
              <Route path="/dashboard/settings" element={<SettingsPage />} />
              <Route path="/my-blogs" element={<Navigate to="/dashboard/stories" replace />} />
              <Route path="/write" element={<Navigate to="/dashboard/write" replace />} />
              <Route path="/edit/:id" element={<EditBlog />} />
              <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
            </Route>

            <Route element={<PrivateRoute><AdminLayout /></PrivateRoute>}>
              <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
              <Route path="/admin/:section" element={<AdminDashboard />} />
            </Route>
          </Routes>
          <AppToaster />
        </ConfirmDialogProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
