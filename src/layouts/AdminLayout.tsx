import React, { useMemo, useState } from 'react';
import {
  Activity,
  BadgeHelp,
  BookOpen,
  FileCog,
  LogOut,
  Mail,
  MessageCircle,
  Shield,
  Tags,
  UserCog,
  Users,
  Wifi,
  Home,
  LockKeyhole,
  KeyRound,
} from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleLabels } from '../lib/permissions';
import { DashboardHeader, DashboardSidebar, type DashboardNavGroup } from '../components/dashboard/DashboardChrome';

function buildAdminGroups(pathname: string): DashboardNavGroup[] {
  return [
    {
      items: [
        { label: 'Dashboard', to: '/admin/overview', icon: Home, active: pathname === '/admin/overview' || pathname === '/admin' },
      ],
    },
    {
      label: 'Management',
      items: [
        { label: 'Users', to: '/admin/users', icon: Users, active: pathname === '/admin/users' },
        { label: 'Roles & Permissions', to: '/admin/roles', icon: KeyRound, active: pathname === '/admin/roles' },
        { label: 'Stories', to: '/admin/stories', icon: BookOpen, active: pathname === '/admin/stories' },
        { label: 'Comments', to: '/admin/comments', icon: MessageCircle, active: pathname === '/admin/comments' },
        { label: 'Categories & Tags', to: '/admin/tags', icon: Tags, active: pathname === '/admin/tags' },
      ],
    },
    {
      label: 'Security & Access',
      items: [
        { label: 'Activity Logs', to: '/admin/activity', icon: Activity, active: pathname === '/admin/activity' },
        { label: 'Security', to: '/admin/security', icon: Shield, active: pathname === '/admin/security' },
        { label: 'MFA Management', to: '/admin/mfa', icon: LockKeyhole, active: pathname === '/admin/mfa' },
        { label: 'Blocked Accounts', to: '/admin/blocked-accounts', icon: UserCog, active: pathname === '/admin/blocked-accounts' },
      ],
    },
    {
      label: 'Settings',
      items: [
        { label: 'General Settings', to: '/admin/settings', icon: FileCog, active: pathname === '/admin/settings' },
        { label: 'Security Settings', to: '/admin/security-settings', icon: Shield, active: pathname === '/admin/security-settings' },
        { label: 'Email Templates', to: '/admin/email-templates', icon: Mail, active: pathname === '/admin/email-templates' },
        { label: 'System Status', to: '/admin/system-status', icon: Wifi, active: pathname === '/admin/system-status' },
      ],
    },
  ];
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const groups = useMemo(() => buildAdminGroups(location.pathname), [location.pathname]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(22,119,255,0.06),transparent_28%),var(--dashboard-page-bg)]">
      <DashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        groups={groups}
        footer={
          <div className="space-y-3">
            <div className="rounded-[18px] border border-[var(--dashboard-sidebar-border)] bg-white/[0.03] p-4">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-white">System Status</p>
                  <p className="mt-1 text-sm text-[var(--dashboard-sidebar-muted)]">All systems operational</p>
                </div>
              </div>
            </div>

            <Link
              to="/"
              className="flex h-12 items-center gap-3 rounded-[14px] px-4 text-[15px] font-medium text-[var(--dashboard-sidebar-text)] transition hover:bg-white/5 hover:text-white"
            >
              <BadgeHelp className="h-5 w-5" />
              View site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex h-12 w-full items-center gap-3 rounded-[14px] px-4 text-[15px] font-medium text-[var(--dashboard-sidebar-text)] transition hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-5 w-5" />
              Log out
            </button>
          </div>
        }
      />

      <div className="lg:pl-[252px]">
        <DashboardHeader
          title="Admin Dashboard"
          searchPlaceholder="Search users, stories, emails, IPs..."
          onMenuClick={() => setSidebarOpen(true)}
          userName={user?.name}
          userRole={roleLabels[user?.role || 'admin']}
          avatar={user?.avatar}
          notificationCount={8}
        />

        <main className="px-4 py-5 sm:px-7 sm:py-6">
          <div className="mx-auto max-w-[1480px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
