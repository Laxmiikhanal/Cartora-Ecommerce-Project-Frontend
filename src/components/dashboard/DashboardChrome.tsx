import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, Menu, Moon, Search, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { brand } from '../../config/brand';
import { cn } from '../../utils/dashboard';
import { DashboardAvatar } from './DashboardPrimitives';

export type DashboardNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  active?: boolean;
};

export type DashboardNavGroup = {
  label?: string;
  items: DashboardNavItem[];
};

export function DashboardSidebar({
  open,
  onClose,
  profile,
  groups,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  profile?: React.ReactNode;
  groups: DashboardNavGroup[];
  footer?: React.ReactNode;
}) {
  const location = useLocation();

  useEffect(() => {
    onClose();
  }, [location.pathname, location.search, onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose]);

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-slate-950/50 transition lg:hidden',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[252px] flex-col border-r border-[var(--dashboard-sidebar-border)] bg-[linear-gradient(180deg,#07172d_0%,#091a32_55%,#071429_100%)] text-[var(--dashboard-sidebar-text)] transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Dashboard sidebar"
      >
        <div className="flex items-center justify-between px-7 pb-7 pt-8">
          <Link to="/" className="flex items-center gap-3 text-white">
            <span className="text-3xl font-semibold tracking-tight text-[var(--dashboard-primary)]">{'</>'}</span>
            <span className="text-[19px] font-semibold tracking-tight">{brand.name}</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {profile ? <div className="px-4 pb-6">{profile}</div> : null}

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {groups.map((group, index) => (
            <div
              key={group.label || group.items[0]?.label}
              className={cn('mb-6', index > 0 && 'border-t border-[var(--dashboard-sidebar-border)] pt-5')}
            >
              {group.label ? (
                <p className="px-3 pb-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--dashboard-sidebar-muted)]">
                  {group.label}
                </p>
              ) : null}
              <nav className="space-y-1">
                {group.items.map(({ label, to, icon: Icon, active }) => (
                  <Link
                    key={to}
                    to={to}
                    className={cn(
                      'flex h-12 items-center gap-3 rounded-[14px] px-4 text-[15px] font-medium transition',
                      active
                        ? 'bg-[linear-gradient(135deg,#1769e8_0%,#2957d8_100%)] text-white shadow-[0_10px_28px_rgba(23,105,232,0.32)]'
                        : 'text-[var(--dashboard-sidebar-text)] hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}
        </div>

        {footer ? <div className="px-4 pb-6">{footer}</div> : null}
      </aside>
    </>
  );
}

export function DashboardHeader({
  title,
  searchPlaceholder,
  onMenuClick,
  userName,
  userRole,
  avatar,
  notificationCount = 0,
  hideTitle = false,
}: {
  title: string;
  searchPlaceholder: string;
  onMenuClick: () => void;
  userName?: string | null;
  userRole?: string | null;
  avatar?: string | null;
  notificationCount?: number;
  hideTitle?: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/92 px-4 py-5 backdrop-blur sm:px-7">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-12 w-12 items-center justify-center rounded-[14px] border border-[var(--dashboard-border)] text-[var(--dashboard-text-primary)] transition hover:border-blue-200 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          {!hideTitle ? (
            <h1 className="text-[18px] font-semibold tracking-tight text-[var(--dashboard-text-primary)] sm:text-[20px]">{title}</h1>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-4 xl:max-w-[980px] xl:flex-row xl:items-center xl:justify-end">
          <div className="relative w-full xl:max-w-[560px]">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              readOnly
              value=""
              placeholder={searchPlaceholder}
              className="h-[50px] w-full rounded-[16px] border border-[var(--dashboard-border)] bg-white pl-11 pr-20 text-sm text-[var(--dashboard-text-primary)] outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-2 py-1 text-xs font-medium text-[var(--dashboard-text-secondary)]">
              Ctrl K
            </span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              aria-label="Theme toggle"
            >
              <Moon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[var(--dashboard-primary)] px-1 text-[11px] font-semibold text-white">
                  {notificationCount}
                </span>
              ) : null}
            </button>

            <button type="button" className="flex items-center gap-3 rounded-full border border-transparent px-1 py-1 transition hover:border-[var(--dashboard-border)]">
              <DashboardAvatar name={userName} src={avatar} size="md" />
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">{userName || 'Cartora user'}</p>
                <p className="text-xs text-[var(--dashboard-text-secondary)]">{userRole || 'Member'}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
