import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Heart,
  LogOut,
  MessageCircle,
  PenSquare,
  Settings,
  Shield,
  BarChart3,
  UserCircle2,
  Home,
  ChevronDown,
} from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleLabels } from '../lib/permissions';
import { DashboardHeader, DashboardSidebar, type DashboardNavGroup } from '../components/dashboard/DashboardChrome';
import { DashboardAvatar } from '../components/dashboard/DashboardPrimitives';

function buildUserGroups(pathname: string, search: string): DashboardNavGroup[] {
  return [
    {
      items: [
        { label: 'Dashboard', to: '/dashboard', icon: Home, active: pathname === '/dashboard' },
      ],
    },
    {
      items: [
        { label: 'My Stories', to: '/dashboard/stories', icon: BookOpen, active: pathname === '/dashboard/stories' },
        { label: 'Write Story', to: '/dashboard/write', icon: PenSquare, active: pathname === '/dashboard/write' },
        { label: 'Bookmarks', to: '/dashboard/bookmarks', icon: Bookmark, active: pathname === '/dashboard/bookmarks' },
        { label: 'Liked Stories', to: '/dashboard/likes', icon: Heart, active: pathname === '/dashboard/likes' },
        { label: 'Comments', to: '/dashboard/comments', icon: MessageCircle, active: pathname === '/dashboard/comments' },
        { label: 'Stats', to: '/dashboard/stats', icon: BarChart3, active: pathname === '/dashboard/stats' },
        { label: 'Profile', to: '/dashboard/profile', icon: UserCircle2, active: pathname === '/dashboard/profile' },
        { label: 'Security', to: '/dashboard/security', icon: Shield, active: pathname === '/dashboard/security' },
        { label: 'Settings', to: '/dashboard/settings', icon: Settings, active: pathname === '/dashboard/settings' },
      ],
    },
  ];
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navGroups = useMemo(
    () => buildUserGroups(location.pathname, location.search),
    [location.pathname, location.search]
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(22,119,255,0.08),transparent_28%),var(--dashboard-page-bg)]">
      <DashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        groups={navGroups}
        profile={
          <div className="rounded-[20px] border border-[var(--dashboard-sidebar-border)] bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              <DashboardAvatar name={user?.name} src={user?.avatar} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[18px] font-semibold text-white">{user?.name}</p>
                <p className="truncate text-sm text-[var(--dashboard-sidebar-muted)]">{user?.bio || 'Software Engineer'}</p>
                <span className="mt-2 inline-flex rounded-full bg-[var(--dashboard-sidebar-active)]/20 px-3 py-1 text-xs font-semibold text-[#b8d3ff]">
                  {roleLabels[user?.role || 'author']}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--dashboard-sidebar-muted)]" />
            </div>
          </div>
        }
        footer={
          <div className="space-y-3 border-t border-[var(--dashboard-sidebar-border)] pt-5">
            <Link
              to="/"
              className="flex h-12 items-center gap-3 rounded-[14px] px-4 text-[15px] font-medium text-[var(--dashboard-sidebar-text)] transition hover:bg-white/5 hover:text-white"
            >
              <Home className="h-5 w-5" />
              Home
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
          title="Dashboard"
          searchPlaceholder="Search stories, tags, users..."
          onMenuClick={() => setSidebarOpen(true)}
          userName={user?.name}
          userRole={roleLabels[user?.role || 'author']}
          avatar={user?.avatar}
          notificationCount={3}
          hideTitle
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
