import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Ban,
  BookOpen,
  CalendarDays,
  Filter,
  FileCog,
  FileText,
  Heart,
  KeyRound,
  LockKeyhole,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCcw,
  Save,
  Settings2,
  Shield,
  Tags,
  Trash2,
  UserRound,
  Wifi,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { BarTrendChart, MultiLineChart } from '../components/dashboard/DashboardCharts';
import { DashboardAvatar, EmptyState, ErrorState, MetricCard, SectionCard, SkeletonBlocks } from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate, formatNumber, formatRelativeDate } from '../utils/dashboard';
import { getAdminActivityLogs, getAdminDashboardData, getAdminUserDetail, getAdminUsers, updateSecuritySettings, type AdminDashboardData } from '../services/adminDashboardService';
import type { AdminUserDetailResponse, Category, EmailTemplate, SecuritySettingsState, SystemSetting, Tag, User } from '../types';
import ModalShell from '../components/ui/ModalShell';

type AdminSection =
  | 'overview'
  | 'users'
  | 'roles'
  | 'stories'
  | 'comments'
  | 'tags'
  | 'activity'
  | 'security'
  | 'mfa'
  | 'blocked-accounts'
  | 'settings'
  | 'security-settings'
  | 'email-templates'
  | 'system-status';

const validSections: AdminSection[] = [
  'overview',
  'users',
  'roles',
  'stories',
  'comments',
  'tags',
  'activity',
  'security',
  'mfa',
  'blocked-accounts',
  'settings',
  'security-settings',
  'email-templates',
  'system-status',
];

const tones = {
  purple: { soft: 'var(--dashboard-purple-soft)', strong: 'var(--dashboard-purple)' },
  blue: { soft: 'var(--dashboard-primary-soft)', strong: 'var(--dashboard-primary)' },
  green: { soft: 'var(--dashboard-green-soft)', strong: 'var(--dashboard-green)' },
  orange: { soft: 'var(--dashboard-orange-soft)', strong: 'var(--dashboard-orange)' },
  red: { soft: 'var(--dashboard-red-soft)', strong: 'var(--dashboard-red)' },
} as const;

function getActiveSection(section?: string): AdminSection {
  return validSections.includes(section as AdminSection) ? (section as AdminSection) : 'overview';
}

const featuredGeneralSettingKeys = [
  'platform.brandName',
  'platform.tagline',
  'content.allowFeaturedSubmissions',
  'content.defaultCategory',
  'moderation.requireReviewForFeatured',
] as const;

const generalSettingMeta: Record<string, {
  label: string;
  description: string;
  type: 'text' | 'textarea' | 'boolean';
}> = {
  'platform.brandName': {
    label: 'Brand name',
    description: 'Primary product identity shown across the platform.',
    type: 'text',
  },
  'platform.tagline': {
    label: 'Tagline',
    description: 'Short brand message used in product and admin surfaces.',
    type: 'textarea',
  },
  'content.allowFeaturedSubmissions': {
    label: 'Allow featured submissions',
    description: 'Controls whether authors can request featured placement.',
    type: 'boolean',
  },
  'content.defaultCategory': {
    label: 'Default category',
    description: 'Applied when a story is created without an explicit category.',
    type: 'text',
  },
  'moderation.requireReviewForFeatured': {
    label: 'Review featured stories',
    description: 'Require moderator or editor review before a story becomes featured.',
    type: 'boolean',
  },
};

function stringifySettingValue(value: unknown) {
  if (typeof value === 'string') {
    return value;
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value ?? '');
  }
}

function parseSettingDraft(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function DateRangeChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-3 py-2 text-sm text-[var(--dashboard-text-secondary)]">
      <CalendarDays className="h-4 w-4" />
      {label}
    </span>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full rounded-2xl border border-[var(--dashboard-border)] px-4 py-3 text-sm outline-none transition focus:border-blue-400"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm outline-none transition focus:border-blue-400"
        />
      )}
    </label>
  );
}

export default function AdminDashboard() {
  const { section } = useParams<{ section: string }>();
  const activeSection = getActiveSection(section);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState({ name: '', description: '', permissions: [] as string[] });
  const [newCategory, setNewCategory] = useState({ name: '', description: '', accentColor: '#1677ff' });
  const [newTag, setNewTag] = useState({ name: '' });
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'author', status: 'active' });
  const [editUser, setEditUser] = useState({ _id: '', name: '', email: '', role: 'author', status: 'active', bio: '', location: '', website: '' });
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userPagination, setUserPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [userFilters, setUserFilters] = useState({ search: '', role: 'all', status: 'all', mfaStatus: 'all', verified: 'all', locked: 'all' });
  const [userDetail, setUserDetail] = useState<AdminUserDetailResponse | null>(null);
  const [securitySettingsDraft, setSecuritySettingsDraft] = useState<SecuritySettingsState | null>(null);
  const [activityFilters, setActivityFilters] = useState({
    search: '',
    method: 'all',
    status: 'all',
    eventCategory: 'all',
  });
  const [activityPage, setActivityPage] = useState(1);
  const [activityPageSize] = useState(20);
  const [activityLogs, setActivityLogs] = useState<AdminDashboardData['activityLogs']>([]);
  const [activityPagination, setActivityPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1,
  });
  const [activityLoading, setActivityLoading] = useState(false);
  const [settingDrafts, setSettingDrafts] = useState<Record<string, string>>({});
  const [newSetting, setNewSetting] = useState({ key: '', category: 'general', value: '' });
  const [templateDrafts, setTemplateDrafts] = useState<Record<string, Partial<EmailTemplate>>>({});
  const [newTemplate, setNewTemplate] = useState<Partial<EmailTemplate>>({
    key: '',
    name: '',
    subject: '',
    category: 'transactional',
    htmlBody: '',
    textBody: '',
    variables: [],
    isActive: true,
  });

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAdminDashboardData();
      setData(result);
      setSettingDrafts(
        Object.fromEntries((result.settings || []).map((item) => [item._id, stringifySettingValue(item.value)]))
      );
      setTemplateDrafts(
        Object.fromEntries((result.emailTemplates || []).map((item) => [item._id, item]))
      );
      setUsers(result.users || []);
      setSecuritySettingsDraft(result.securitySettings || null);
    } catch {
      setError("We couldn't load the admin console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadUsers = async (page = userPagination.page) => {
    try {
      setUsersLoading(true);
      const result = await getAdminUsers({
        page,
        limit: userPagination.limit,
        ...(userFilters.search ? { search: userFilters.search } : {}),
        ...(userFilters.role !== 'all' ? { role: userFilters.role } : {}),
        ...(userFilters.status !== 'all' ? { status: userFilters.status } : {}),
        ...(userFilters.mfaStatus !== 'all' ? { mfaStatus: userFilters.mfaStatus } : {}),
        ...(userFilters.verified !== 'all' ? { verified: String(userFilters.verified === 'verified') } : {}),
        ...(userFilters.locked !== 'all' ? { locked: String(userFilters.locked === 'locked') } : {}),
      });
      setUsers(result.users);
      setUserPagination(result.pagination);
    } catch {
      toast.error("We couldn't load users.");
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(1);
  }, [userFilters.search, userFilters.role, userFilters.status, userFilters.mfaStatus, userFilters.verified, userFilters.locked]);

  const loadActivityLogs = async (page = activityPage) => {
    try {
      setActivityLoading(true);
      const result = await getAdminActivityLogs({
        page,
        limit: activityPageSize,
        search: activityFilters.search,
        method: activityFilters.method,
        status: activityFilters.status,
        eventCategory: activityFilters.eventCategory,
      });
      setActivityLogs(result.logs);
      setActivityPagination(result.pagination);
    } catch {
      toast.error("We couldn't load activity logs.");
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    setActivityPage(1);
  }, [activityFilters.search, activityFilters.method, activityFilters.status, activityFilters.eventCategory]);

  useEffect(() => {
    loadActivityLogs(activityPage);
  }, [activityPage, activityFilters.search, activityFilters.method, activityFilters.status, activityFilters.eventCategory]);

  const overviewMetrics = data?.overview?.totals;
  const blockedUsers = useMemo(
    () => (data?.users || []).filter((user) => user.accountLocked || user.permanentlyLocked || user.status === 'suspended'),
    [data?.users]
  );
  const runAction = async (id: string, action: () => Promise<void>, successMessage: string) => {
    try {
      setBusyId(id);
      await action();
      toast.success(successMessage);
      await loadDashboard();
      await loadActivityLogs(activityPage);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const saveSetting = async (id: string) => {
    const setting = data?.settings.find((item) => item._id === id);
    if (!setting) return;
    const parsedValue = parseSettingDraft(settingDrafts[id] || '');
    await runAction(id, () => api.put(`/admin/settings/${id}`, { value: parsedValue, category: setting.category, key: setting.key }), 'Setting updated');
  };

  const saveTemplate = async (id: string) => {
    const template = templateDrafts[id];
    await runAction(id, () => api.put(`/admin/email-templates/${id}`, template), 'Template updated');
  };

  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error('Name, email, and password are required');
      return;
    }

    await runAction(
      'create-user',
      () =>
        api.post('/admin/users', {
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
          status: newUser.status,
        }),
      'Account created successfully'
    );
    setShowCreateUserModal(false);
    await loadUsers(userPagination.page);
    setNewUser({ name: '', email: '', password: '', role: 'author', status: 'active' });
  };

  const openUserDetail = async (userId: string) => {
    try {
      setBusyId(`detail-${userId}`);
      const detail = await getAdminUserDetail(userId);
      setUserDetail(detail);
      setEditUser({
        _id: detail.user._id,
        name: detail.user.name,
        email: detail.user.email,
        role: detail.user.role,
        status: detail.user.status || 'active',
        bio: detail.user.bio || '',
        location: detail.user.location || '',
        website: detail.user.website || '',
      });
      setShowUserDetailModal(true);
    } catch {
      toast.error("We couldn't load that user.");
    } finally {
      setBusyId(null);
    }
  };

  const saveUserEdit = async () => {
    if (!editUser._id) return;
    await runAction(
      `edit-user-${editUser._id}`,
      async () => {
        await api.put(`/admin/users/${editUser._id}`, {
          name: editUser.name,
          email: editUser.email,
          status: editUser.status,
          bio: editUser.bio,
          location: editUser.location,
          website: editUser.website,
        });
        await loadUsers(userPagination.page);
        if (showUserDetailModal) {
          const refreshed = await getAdminUserDetail(editUser._id);
          setUserDetail(refreshed);
        }
      },
      'User updated successfully'
    );
    setShowEditUserModal(false);
  };

  const saveSecuritySettings = async () => {
    if (!securitySettingsDraft) return;
    await runAction(
      'save-security-settings',
      async () => {
        const updated = await updateSecuritySettings(securitySettingsDraft);
        setSecuritySettingsDraft(updated);
      },
      'Security settings updated'
    );
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-[188px] animate-pulse rounded-[20px] border border-[var(--dashboard-border)] bg-white" />)
          : [
              { label: 'Total Users', value: overviewMetrics?.users || 0, icon: UserRound, tone: tones.purple, sparkline: data?.overview?.trends.users.map((item) => item.value) || [] },
              { label: 'Total Stories', value: overviewMetrics?.stories || 0, icon: FileText, tone: tones.blue, sparkline: data?.overview?.trends.stories.map((item) => item.value) || [] },
              { label: 'Total Comments', value: overviewMetrics?.comments || 0, icon: MessageCircle, tone: tones.green, sparkline: data?.overview?.trends.comments.map((item) => item.value) || [] },
              { label: 'Total Likes', value: overviewMetrics?.likes || 0, icon: Heart, tone: tones.orange, sparkline: data?.overview?.topStories.map((item) => item.likes || 0) || [] },
            ].map((card) => <MetricCard key={card.label} label={card.label} value={card.value} change={null} icon={card.icon} iconTone={card.tone} sparkline={card.sparkline} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <SectionCard title="Overview Analytics" action={<DateRangeChip label="Last 7 days" />} className="xl:col-span-7">
          {loading ? (
            <div className="h-[360px] animate-pulse rounded-[20px] bg-slate-100" />
          ) : (
            <MultiLineChart
              data={(data?.overview?.trends.users || []).map((item, index) => ({
                label: item.label,
                users: item.value,
                stories: data?.overview?.trends.stories[index]?.value || 0,
                comments: data?.overview?.trends.comments[index]?.value || 0,
              }))}
              series={[
                { key: 'users', label: 'Users', color: '#1677ff' },
                { key: 'stories', label: 'Stories', color: '#7f56d9' },
                { key: 'comments', label: 'Comments', color: '#12b76a' },
              ]}
            />
          )}
        </SectionCard>

        <SectionCard title="Recent Operational Events" className="xl:col-span-5">
          {loading ? (
            <SkeletonBlocks rows={4} />
          ) : data?.overview?.recentActivities.length ? (
            <div className="space-y-4">
              {data.overview.recentActivities.map((log) => (
                <div key={log._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <p className="text-sm font-semibold capitalize text-[var(--dashboard-text-primary)]">{log.action.replace(/_/g, ' ')}</p>
                  <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{log.user?.email || 'System'} • {formatRelativeDate(log.createdAt)}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No recent activity" description="Operational events will appear here as the platform is used." />
          )}
        </SectionCard>
      </div>
    </div>
  );

  const renderUsers = () => (
    <SectionCard title="Users" subtitle="Create, edit, lock, unlock, assign roles, and reset MFA from one place.">
      {loading || usersLoading ? (
        <SkeletonBlocks rows={7} />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">Account actions</p>
              <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">Search, review, edit, archive, restore, and secure user accounts from one workspace.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateUserModal(true)}
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create account
            </button>
          </div>

          <div className="grid gap-4 rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4 md:grid-cols-3 xl:grid-cols-6">
            <Field label="Search" value={userFilters.search} onChange={(value) => setUserFilters((prev) => ({ ...prev, search: value }))} placeholder="Search name or email" />
            {[
              ['Role', 'role', ['all', 'reader', 'author', 'editor', 'moderator', 'admin', 'super_admin']],
              ['Status', 'status', ['all', 'pending', 'active', 'suspended', 'invited', 'archived']],
              ['MFA', 'mfaStatus', ['all', 'enabled', 'disabled']],
              ['Verified', 'verified', ['all', 'verified', 'unverified']],
              ['Locked', 'locked', ['all', 'locked', 'unlocked']],
            ].map(([label, key, options]) => (
              <label key={String(key)} className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">{String(label)}</span>
                <select
                  value={(userFilters as any)[key]}
                  onChange={(event) => setUserFilters((prev) => ({ ...prev, [key]: event.target.value }))}
                  className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none"
                >
                  {(options as string[]).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[var(--dashboard-border)]">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.12em] text-[var(--dashboard-text-muted)]">
                  <th className="pb-3">User</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Verified</th>
                  <th className="pb-3">MFA</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dashboard-border)]">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <DashboardAvatar name={user.name} src={user.avatar} />
                        <div>
                          <p className="font-semibold text-[var(--dashboard-text-primary)]">{user.name}</p>
                          <p className="text-sm text-[var(--dashboard-text-secondary)]">{user.email}</p>
                          <p className="text-xs text-[var(--dashboard-text-muted)]">{user.lastLoginAt ? `Last login ${formatRelativeDate(user.lastLoginAt)}` : 'No login yet'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <select
                        value={user.role}
                        onChange={(event) => runAction(`role-${user._id}`, () => api.put(`/admin/users/${user._id}/role`, { role: event.target.value }), 'Role updated')}
                        className="h-10 rounded-xl border border-[var(--dashboard-border)] bg-white px-3 text-sm outline-none"
                      >
                        {['reader', 'author', 'editor', 'moderator', 'admin', 'super_admin'].map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.status === 'archived' ? 'bg-slate-200 text-slate-700' : user.status === 'suspended' ? 'bg-[var(--dashboard-orange-soft)] text-[var(--dashboard-orange)]' : 'bg-[var(--dashboard-primary-soft)] text-[var(--dashboard-primary)]'}`}>{user.status || 'active'}</span>
                    </td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{user.isEmailVerified ? 'Verified' : 'Unverified'}</td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{user.mfaEnabled ? 'Enabled' : 'Disabled'}</td>
                    <td className="py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button type="button" onClick={() => openUserDetail(user._id)} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-700">View</button>
                        <button type="button" onClick={() => { setEditUser({ _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status || 'active', bio: user.bio || '', location: user.location || '', website: user.website || '' }); setShowEditUserModal(true); }} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-700"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => runAction(`mfa-${user._id}`, () => api.post(`/admin/users/${user._id}/mfa-reset`), 'MFA reset')} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-600">Reset MFA</button>
                        <button type="button" onClick={() => runAction(`logout-sessions-${user._id}`, () => api.post(`/admin/users/${user._id}/logout-all-sessions`), 'All sessions revoked')} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-600">Force logout</button>
                        <button type="button" onClick={() => runAction(`reset-password-${user._id}`, () => api.post(`/admin/users/${user._id}/password-reset`), 'Password reset email sent')} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-600">Reset password</button>
                        <button type="button" onClick={() => runAction(`lock-${user._id}`, () => api.post(`/admin/users/${user._id}/${user.accountLocked || user.permanentlyLocked ? 'unlock' : 'lock'}`, user.accountLocked || user.permanentlyLocked ? {} : { permanent: false, duration: 60, reason: 'admin_action' }), user.accountLocked || user.permanentlyLocked ? 'User unlocked' : 'User locked')} className="rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-600">{user.accountLocked || user.permanentlyLocked ? 'Unlock' : 'Lock'}</button>
                        {user.status === 'archived' || user.isDeleted ? (
                          <button type="button" onClick={() => runAction(`restore-user-${user._id}`, async () => { await api.post(`/admin/users/${user._id}/restore`); await loadUsers(userPagination.page); }, 'User restored')} className="rounded-xl border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-700">Restore</button>
                        ) : (
                          <button type="button" onClick={() => runAction(`delete-user-${user._id}`, async () => { await api.delete(`/admin/users/${user._id}`); await loadUsers(userPagination.page); }, 'User archived')} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600"><Trash2 className="h-4 w-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {userPagination.pages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--dashboard-border)] bg-white px-4 py-4">
              <button type="button" onClick={() => loadUsers(Math.max(1, userPagination.page - 1))} disabled={userPagination.page === 1} className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700 disabled:opacity-50">Previous</button>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: userPagination.pages }, (_, index) => index + 1).map((page) => (
                  <button key={page} type="button" onClick={() => loadUsers(page)} className={`inline-flex h-10 min-w-10 items-center justify-center rounded-2xl px-3 text-sm font-semibold ${page === userPagination.page ? 'bg-[var(--dashboard-primary)] text-white' : 'border border-[var(--dashboard-border)] bg-white text-slate-700'}`}>{page}</button>
                ))}
              </div>
              <button type="button" onClick={() => loadUsers(Math.min(userPagination.pages, userPagination.page + 1))} disabled={userPagination.page === userPagination.pages} className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700 disabled:opacity-50">Next</button>
            </div>
          ) : null}
        </div>
      )}
    </SectionCard>
  );

  const renderRoles = () => (
    <SectionCard title="Roles & Permissions" subtitle="Create custom roles, inspect permission coverage, and manage system protections.">
      {loading ? (
        <SkeletonBlocks rows={6} />
      ) : (
        <div className="space-y-6">
          <div className="rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Role name" value={newRole.name} onChange={(value) => setNewRole((prev) => ({ ...prev, name: value }))} />
              <Field label="Description" value={newRole.description} onChange={(value) => setNewRole((prev) => ({ ...prev, description: value }))} />
              <button
                type="button"
                onClick={() => runAction('create-role', () => api.post('/roles', newRole), 'Role created')}
                className="mt-7 inline-flex h-11 items-center justify-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create role
              </button>
            </div>
            <div className="mt-4 grid gap-2 md:grid-cols-3 xl:grid-cols-4">
              {(data?.permissions || []).map((permission) => (
                <label key={permission.key} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={newRole.permissions.includes(permission.key)}
                    onChange={(event) =>
                      setNewRole((prev) => ({
                        ...prev,
                        permissions: event.target.checked
                          ? [...prev.permissions, permission.key]
                          : prev.permissions.filter((item) => item !== permission.key),
                      }))
                    }
                  />
                  <span>{permission.key}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {(data?.roles || []).map((role) => (
              <div key={role._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-white p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-[var(--dashboard-text-primary)]">{role.name}</p>
                    <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{role.description || 'No description provided'}</p>
                    <p className="mt-2 text-sm text-[var(--dashboard-text-secondary)]">{role.usageCount || 0} assigned users</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {role.permissions.slice(0, 8).map((permission) => (
                        <span key={permission} className="rounded-full bg-[var(--dashboard-surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-text-secondary)]">{permission}</span>
                      ))}
                    </div>
                  </div>
                  {!role.isSystem ? (
                    <button type="button" onClick={() => runAction(`delete-role-${role._id}`, () => api.delete(`/roles/${role._id}`), 'Role deleted')} className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600">Delete role</button>
                  ) : (
                    <span className="rounded-full bg-[var(--dashboard-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-primary)]">System role</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );

  const renderStories = () => (
    <SectionCard title="Stories" subtitle="Publish, archive, feature, review, and inspect content metadata.">
      {loading ? (
        <SkeletonBlocks rows={6} />
      ) : data?.blogs.length ? (
        <div className="space-y-4">
          {data.blogs.map((story) => (
            <div key={story._id} className="rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex gap-4">
                  <img src={story.coverImage} alt={story.title} className="h-20 w-28 rounded-[16px] object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--dashboard-primary)]">{story.category || 'Engineering'}</p>
                    <h3 className="mt-2 line-clamp-1 text-lg font-semibold text-[var(--dashboard-text-primary)]">{story.title}</h3>
                    <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">By {story.author.name} • {formatDisplayDate(story.publishedAt || story.createdAt)}</p>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm text-[var(--dashboard-text-secondary)]">
                      <span>{formatNumber(story.views || 0)} views</span>
                      <span>{formatNumber(story.likes || 0)} likes</span>
                      <span>{formatNumber(story.bookmarks || 0)} bookmarks</span>
                      <span>{formatNumber(story.commentsCount || 0)} comments</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => runAction(`feature-${story._id}`, () => api.put(`/admin/blogs/${story._id}/review`, { featured: !story.featured }), story.featured ? 'Story unfeatured' : 'Story featured')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{story.featured ? 'Unfeature' : 'Feature'}</button>
                  <button type="button" onClick={() => runAction(`publish-${story._id}`, () => api.put(`/admin/blogs/${story._id}/review`, { status: story.status === 'published' ? 'archived' : 'published' }), 'Story status updated')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{story.status === 'published' ? 'Archive' : 'Publish'}</button>
                  <button type="button" onClick={() => runAction(`approve-${story._id}`, () => api.put(`/admin/blogs/${story._id}/review`, { reviewStatus: 'approved' }), 'Story approved')} className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-700">Approve</button>
                  <button type="button" onClick={() => runAction(`reject-${story._id}`, () => api.put(`/admin/blogs/${story._id}/review`, { reviewStatus: 'rejected' }), 'Story rejected')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600">Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No stories found" description="Stories will appear here as authors publish to the platform." />
      )}
    </SectionCard>
  );

  const renderComments = () => (
    <SectionCard title="Comments" subtitle="Moderate the global comment queue across the platform.">
      {loading ? (
        <SkeletonBlocks rows={6} />
      ) : data?.comments.length ? (
        <div className="space-y-4">
          {data.comments.map((comment) => (
            <div key={comment._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
              <div className="flex items-start gap-3">
                <DashboardAvatar name={comment.author.name} src={comment.author.avatar} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="font-semibold text-[var(--dashboard-text-primary)]">{comment.author.name}</p>
                      <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">
                        {(typeof comment.blog === 'string' ? comment.blog : comment.blog?.title) || 'Story'} • {formatRelativeDate(comment.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => runAction(`visible-${comment._id}`, () => api.put(`/admin/comments/${comment._id}`, { status: 'visible' }), 'Comment restored')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Show</button>
                      <button type="button" onClick={() => runAction(`hidden-${comment._id}`, () => api.put(`/admin/comments/${comment._id}`, { status: 'hidden' }), 'Comment hidden')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Hide</button>
                      <button type="button" onClick={() => runAction(`pin-${comment._id}`, () => api.put(`/admin/comments/${comment._id}`, { isPinned: !comment.isPinned }), comment.isPinned ? 'Comment unpinned' : 'Comment pinned')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{comment.isPinned ? 'Unpin' : 'Pin'}</button>
                      <button type="button" onClick={() => runAction(`delete-comment-${comment._id}`, () => api.delete(`/admin/comments/${comment._id}`), 'Comment deleted')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600">Delete</button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--dashboard-text-secondary)]">{comment.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No comments in queue" description="Comment moderation entries will appear here once users start engaging." />
      )}
    </SectionCard>
  );

  const renderTags = () => (
    <div className="space-y-6">
      <SectionCard title="Categories" subtitle="Manage editorial taxonomy used across stories.">
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Field label="Name" value={newCategory.name} onChange={(value) => setNewCategory((prev) => ({ ...prev, name: value }))} />
          <Field label="Description" value={newCategory.description} onChange={(value) => setNewCategory((prev) => ({ ...prev, description: value }))} />
          <Field label="Accent Color" value={newCategory.accentColor} onChange={(value) => setNewCategory((prev) => ({ ...prev, accentColor: value }))} />
          <button type="button" onClick={() => runAction('create-category', () => api.post('/admin/categories', newCategory), 'Category created')} className="mt-7 inline-flex h-11 items-center justify-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"><Plus className="mr-2 h-4 w-4" />Create category</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(data?.categories || []).map((category: Category) => (
            <div key={category._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[var(--dashboard-text-primary)]">{category.name}</p>
                  <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{category.description || category.slug}</p>
                </div>
                <span className="h-5 w-5 rounded-full" style={{ backgroundColor: category.accentColor || '#1677ff' }} />
              </div>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => runAction(`toggle-category-${category._id}`, () => api.put(`/admin/categories/${category._id}`, { ...category, isActive: !category.isActive }), category.isActive ? 'Category archived' : 'Category activated')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{category.isActive ? 'Archive' : 'Activate'}</button>
                <button type="button" onClick={() => runAction(`delete-category-${category._id}`, () => api.delete(`/admin/categories/${category._id}`), 'Category archived')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Tags" subtitle="Manage topic tags and usage visibility.">
        <div className="mb-6 grid gap-4 md:grid-cols-[1fr_auto]">
          <Field label="Tag name" value={newTag.name} onChange={(value) => setNewTag({ name: value })} />
          <button type="button" onClick={() => runAction('create-tag', () => api.post('/admin/tags', newTag), 'Tag created')} className="mt-7 inline-flex h-11 items-center justify-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"><Plus className="mr-2 h-4 w-4" />Create tag</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(data?.tags || []).map((tag: Tag) => (
            <div key={tag._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
              <p className="font-semibold text-[var(--dashboard-text-primary)]">{tag.name}</p>
              <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{formatNumber(tag.usageCount)} uses</p>
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={() => runAction(`toggle-tag-${tag._id}`, () => api.put(`/admin/tags/${tag._id}`, { ...tag, isActive: !tag.isActive }), tag.isActive ? 'Tag archived' : 'Tag activated')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{tag.isActive ? 'Archive' : 'Activate'}</button>
                <button type="button" onClick={() => runAction(`delete-tag-${tag._id}`, () => api.delete(`/admin/tags/${tag._id}`), 'Tag archived')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );

  const renderActivity = () => (
    <SectionCard title="Activity Logs" subtitle="Searchable administrative and platform event history.">
      {loading || activityLoading ? (
        <SkeletonBlocks rows={8} />
      ) : activityLogs.length ? (
        <div className="space-y-4">
          <div className="grid gap-4 rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <Field
                label="Search"
                value={activityFilters.search}
                onChange={(value) => setActivityFilters((prev) => ({ ...prev, search: value }))}
                placeholder="Search action, endpoint, IP, or actor..."
              />
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Method</span>
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={activityFilters.method}
                  onChange={(event) => setActivityFilters((prev) => ({ ...prev, method: event.target.value }))}
                  className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white pl-10 pr-4 text-sm outline-none"
                >
                  {['all', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => (
                    <option key={method} value={method}>
                      {method === 'all' ? 'All methods' : method}
                    </option>
                  ))}
                </select>
              </div>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Status</span>
                <select
                  value={activityFilters.status}
                  onChange={(event) => setActivityFilters((prev) => ({ ...prev, status: event.target.value }))}
                  className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none"
                >
                  <option value="all">All status</option>
                  <option value="success">Success</option>
                  <option value="failure">Failure</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Category</span>
                <select
                  value={activityFilters.eventCategory}
                  onChange={(event) => setActivityFilters((prev) => ({ ...prev, eventCategory: event.target.value }))}
                  className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none"
                >
                  {['all', 'auth', 'content', 'comment', 'user', 'role', 'security', 'settings', 'system'].map((category) => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All categories' : category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--dashboard-border)] bg-white px-4 py-3 text-sm text-[var(--dashboard-text-secondary)]">
            <span>
              Showing {(activityPagination.page - 1) * activityPagination.limit + 1}-
              {Math.min(activityPagination.page * activityPagination.limit, activityPagination.total)} of {activityPagination.total} logs
            </span>
            <span>
              Page {activityPagination.page} of {activityPagination.pages}
            </span>
          </div>

          {activityLogs.map((log) => (
            <div key={log._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">{log.action}</p>
                  <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{log.user?.email || 'System'} • {log.method || 'GET'} • {log.endpoint || '/'} • {formatRelativeDate(log.createdAt)}</p>
                </div>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${log.status === 'success' ? 'bg-[var(--dashboard-green-soft)] text-[var(--dashboard-green)]' : 'bg-[var(--dashboard-red-soft)] text-[var(--dashboard-red)]'}`}>{log.status}</span>
              </div>
            </div>
          ))}

          {activityPagination.pages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--dashboard-border)] bg-white px-4 py-4">
              <button
                type="button"
                onClick={() => setActivityPage((page) => Math.max(1, page - 1))}
                disabled={activityPagination.page === 1}
                className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: activityPagination.pages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setActivityPage(page)}
                    className={`inline-flex h-10 min-w-10 items-center justify-center rounded-2xl px-3 text-sm font-semibold transition ${
                      page === activityPagination.page
                        ? 'bg-[var(--dashboard-primary)] text-white'
                        : 'border border-[var(--dashboard-border)] bg-white text-slate-700'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActivityPage((page) => Math.min(activityPagination.pages, page + 1))}
                disabled={activityPagination.page === activityPagination.pages}
                className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <EmptyState title="No matching activity" description="Try another method, status, or search term to see more log events." />
      )}
    </SectionCard>
  );

  const renderSecurity = () => (
    <SectionCard title="Security" subtitle="Operational security metrics, lock posture, and recent incidents.">
      {loading ? (
        <SkeletonBlocks rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ['Failed Logins', data?.securityMetrics?.failedLogins || 0, Shield, tones.red],
              ['Locked Accounts', data?.securityMetrics?.lockedAccounts || 0, Ban, tones.orange],
              ['MFA Enabled', data?.securityMetrics?.mfaEnabled || 0, LockKeyhole, tones.purple],
              ['Security Score', data?.securityMetrics?.securityScore || 0, Shield, tones.green],
            ].map(([label, value, Icon, tone]) => (
              <MetricCard key={String(label)} label={String(label)} value={Number(value)} change={null} icon={Icon as any} iconTone={tone as any} sparkline={[Math.max(Number(value) * 0.7, 1), Math.max(Number(value) * 0.85, 1), Number(value)]} />
            ))}
          </div>

          <SectionCard title="Recent Incidents" className="!p-0 shadow-none border-0 bg-transparent">
            {data?.securityMetrics?.recentIncidents?.length ? (
              <div className="space-y-3">
                {data.securityMetrics.recentIncidents.map((incident) => (
                  <div key={incident._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                    <p className="font-semibold text-[var(--dashboard-text-primary)]">{incident.action}</p>
                    <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{incident.user?.email || incident.ipAddress} • {formatRelativeDate(incident.createdAt)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No recent incidents" description="Security incidents will appear here as risk events are logged." />
            )}
          </SectionCard>
        </div>
      )}
    </SectionCard>
  );

  const renderMfa = () => (
    <SectionCard title="MFA Management" subtitle="Inspect MFA adoption across privileged roles and intervene when needed.">
      {loading ? (
        <SkeletonBlocks rows={5} />
      ) : (
        <div className="space-y-4">
          {(data?.users || [])
            .filter((user) => ['admin', 'super_admin', 'editor', 'moderator'].includes(user.role))
            .map((user) => (
              <div key={user._id} className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                <div className="flex items-center gap-3">
                  <DashboardAvatar name={user.name} src={user.avatar} />
                  <div>
                    <p className="font-semibold text-[var(--dashboard-text-primary)]">{user.name}</p>
                    <p className="text-sm text-[var(--dashboard-text-secondary)]">{user.role} • {user.mfaEnabled ? 'MFA enabled' : 'MFA disabled'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => runAction(`mfa-reset-${user._id}`, () => api.post(`/admin/users/${user._id}/mfa-reset`), 'MFA reset')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Reset MFA</button>
              </div>
            ))}
        </div>
      )}
    </SectionCard>
  );

  const renderBlockedAccounts = () => (
    <SectionCard title="Blocked Accounts" subtitle="Resolve temporary locks, permanent locks, and manual suspensions.">
      {blockedUsers.length ? (
        <div className="space-y-4">
          {blockedUsers.map((user) => (
            <div key={user._id} className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
              <div className="flex items-center gap-3">
                <DashboardAvatar name={user.name} src={user.avatar} />
                <div>
                  <p className="font-semibold text-[var(--dashboard-text-primary)]">{user.name}</p>
                  <p className="text-sm text-[var(--dashboard-text-secondary)]">{user.email} • {user.lockReason || user.status || 'locked'}</p>
                </div>
              </div>
              <button type="button" onClick={() => runAction(`unlock-${user._id}`, () => api.post(`/admin/users/${user._id}/unlock`), 'Account unlocked')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Unlock account</button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No blocked accounts" description="Locked or suspended accounts will appear here when intervention is needed." />
      )}
    </SectionCard>
  );

  const renderSettings = () => (
    <SectionCard title="General Settings" subtitle="Manage product-level defaults, brand values, and operational toggles.">
      {loading ? (
        <SkeletonBlocks rows={5} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[24px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-[16px] bg-[var(--dashboard-primary-soft)] text-[var(--dashboard-primary)]">
                  <Settings2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-lg font-semibold text-[var(--dashboard-text-primary)]">Core product defaults</p>
                  <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">These settings define the current Cartora brand and publishing defaults.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {featuredGeneralSettingKeys.map((settingKey) => {
                  const setting = data?.settings.find((item) => item.key === settingKey);
                  if (!setting) {
                    return (
                      <div key={settingKey} className="rounded-[20px] border border-dashed border-[var(--dashboard-border)] bg-white px-4 py-5">
                        <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">{generalSettingMeta[settingKey].label}</p>
                        <p className="mt-2 text-sm text-[var(--dashboard-text-secondary)]">This setting is not available yet.</p>
                      </div>
                    );
                  }

                  const draft = settingDrafts[setting._id] || '';
                  const meta = generalSettingMeta[setting.key];

                  return (
                    <div key={setting._id} className="rounded-[20px] border border-[var(--dashboard-border)] bg-white p-4 shadow-[0_14px_32px_rgba(15,23,42,0.06)]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">{meta.label}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--dashboard-text-muted)]">{setting.key}</p>
                        </div>
                        <span className="rounded-full bg-[var(--dashboard-primary-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dashboard-primary)]">
                          {setting.category}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-[var(--dashboard-text-secondary)]">{meta.description}</p>
                      <div className="mt-4">
                        {meta.type === 'boolean' ? (
                          <select
                            value={draft.trim() === 'false' ? 'false' : 'true'}
                            onChange={(event) => setSettingDrafts((prev) => ({ ...prev, [setting._id]: event.target.value }))}
                            className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none"
                          >
                            <option value="true">Enabled</option>
                            <option value="false">Disabled</option>
                          </select>
                        ) : meta.type === 'textarea' ? (
                          <textarea
                            value={draft}
                            onChange={(event) => setSettingDrafts((prev) => ({ ...prev, [setting._id]: event.target.value }))}
                            rows={3}
                            className="w-full rounded-2xl border border-[var(--dashboard-border)] px-4 py-3 text-sm outline-none transition focus:border-blue-400"
                          />
                        ) : (
                          <input
                            value={draft}
                            onChange={(event) => setSettingDrafts((prev) => ({ ...prev, [setting._id]: event.target.value }))}
                            className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm outline-none transition focus:border-blue-400"
                          />
                        )}
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => saveSetting(setting._id)}
                          className="inline-flex h-10 items-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"
                        >
                          <Save className="mr-2 h-4 w-4" />
                          Save
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[24px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-5">
              <p className="text-lg font-semibold text-[var(--dashboard-text-primary)]">Add custom setting</p>
              <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">Create extra product flags or metadata entries when you need them.</p>
              <div className="mt-5 space-y-4">
                <Field label="Key" value={newSetting.key} onChange={(value) => setNewSetting((prev) => ({ ...prev, key: value }))} />
                <Field label="Category" value={newSetting.category} onChange={(value) => setNewSetting((prev) => ({ ...prev, category: value }))} />
                <Field label="Value (JSON or text)" value={newSetting.value} onChange={(value) => setNewSetting((prev) => ({ ...prev, value }))} textarea />
              </div>
              <button
                type="button"
                onClick={() =>
                  runAction(
                    'create-setting',
                    async () => {
                      await api.post('/admin/settings', {
                        key: newSetting.key,
                        category: newSetting.category,
                        value: parseSettingDraft(newSetting.value),
                      });
                      setNewSetting({ key: '', category: 'general', value: '' });
                    },
                    'Setting created'
                  )
                }
                className="mt-5 inline-flex h-11 items-center justify-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(data?.settings || [])
              .filter((setting) => !featuredGeneralSettingKeys.includes(setting.key as (typeof featuredGeneralSettingKeys)[number]))
              .map((setting: SystemSetting) => (
              <div key={setting._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--dashboard-text-primary)]">{setting.key}</p>
                    <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{setting.category}</p>
                    <textarea value={settingDrafts[setting._id] || ''} onChange={(event) => setSettingDrafts((prev) => ({ ...prev, [setting._id]: event.target.value }))} rows={4} className="mt-3 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 py-3 text-sm outline-none transition focus:border-blue-400" />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => saveSetting(setting._id)} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold"><Save className="h-4 w-4" /></button>
                    <button type="button" onClick={() => runAction(`delete-setting-${setting._id}`, () => api.delete(`/admin/settings/${setting._id}`), 'Setting deleted')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );

  const renderSecuritySettings = () => (
    <SectionCard title="Security Settings" subtitle="Update platform-wide security policies and rate limits.">
      {loading ? (
        <div className="h-[320px] animate-pulse rounded-[20px] bg-slate-100" />
      ) : securitySettingsDraft ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="block rounded-[18px] bg-[var(--dashboard-surface-muted)] p-4">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Require Admin MFA</span>
              <select value={securitySettingsDraft.requireAdminMFA ? 'true' : 'false'} onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, requireAdminMFA: event.target.value === 'true' } : prev)} className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none">
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </label>
            <label className="block rounded-[18px] bg-[var(--dashboard-surface-muted)] p-4">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Admin IP allowlist</span>
              <select value={securitySettingsDraft.enforceIpAllowlist ? 'true' : 'false'} onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, enforceIpAllowlist: event.target.value === 'true' } : prev)} className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none">
                <option value="false">Disabled</option>
                <option value="true">Enabled</option>
              </select>
            </label>
            {[
              ['passwordExpiryDays', 'Password expiry'],
              ['maxLoginAttempts', 'Max login attempts'],
              ['lockoutDurationMinutes', 'Lockout minutes'],
              ['sessionTimeoutMinutes', 'Session timeout'],
            ].map(([key, label]) => (
              <label key={key} className="block rounded-[18px] bg-[var(--dashboard-surface-muted)] p-4">
                <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">{label}</span>
                <input type="number" value={(securitySettingsDraft as any)[key]} onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, [key]: Number(event.target.value) } : prev)} className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none" />
              </label>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block rounded-[18px] bg-[var(--dashboard-surface-muted)] p-4">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Allowed IP addresses</span>
              <textarea
                rows={5}
                value={(securitySettingsDraft.ipAllowlist || []).join('\n')}
                onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, ipAllowlist: event.target.value.split('\n').map((value) => value.trim()).filter(Boolean) } : prev)}
                placeholder={'127.0.0.1\n192.168.1.10'}
                className="w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
            <label className="block rounded-[18px] bg-[var(--dashboard-surface-muted)] p-4">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Blocked IP addresses</span>
              <textarea
                rows={5}
                value={(securitySettingsDraft.ipBlocklist || []).join('\n')}
                onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, ipBlocklist: event.target.value.split('\n').map((value) => value.trim()).filter(Boolean) } : prev)}
                placeholder={'203.0.113.20\n198.51.100.7'}
                className="w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Object.entries(securitySettingsDraft.rateLimits || {}).map(([type, limits]) => (
              <div key={type} className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
                <p className="font-semibold capitalize text-[var(--dashboard-text-primary)]">{type} limiter</p>
                <div className="mt-4 grid gap-4">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-secondary)]">Window (minutes)</span>
                    <input type="number" value={Math.round((limits.windowMs || 0) / 60000)} onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, rateLimits: { ...prev.rateLimits, [type]: { ...prev.rateLimits[type], windowMs: Number(event.target.value) * 60000 } } } : prev)} className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-secondary)]">Max requests</span>
                    <input type="number" value={limits.maxRequests} onChange={(event) => setSecuritySettingsDraft((prev) => prev ? { ...prev, rateLimits: { ...prev.rateLimits, [type]: { ...prev.rateLimits[type], maxRequests: Number(event.target.value) } } } : prev)} className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] bg-white px-4 text-sm outline-none" />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={saveSecuritySettings} className="inline-flex h-11 items-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"><Save className="mr-2 h-4 w-4" />Save security settings</button>
            <button type="button" onClick={() => { setSecuritySettingsDraft(data?.securitySettings || null); toast.success('Security settings refreshed'); }} className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold"><RefreshCcw className="mr-2 h-4 w-4" />Reset draft</button>
          </div>
        </div>
      ) : (
        <EmptyState title="No security settings found" description="Security settings will appear here once the backend is reachable." />
      )}
    </SectionCard>
  );

  const renderEmailTemplates = () => (
    <SectionCard title="Email Templates" subtitle="Manage transactional templates, preview updates, and send tests.">
      {loading ? (
        <SkeletonBlocks rows={5} />
      ) : (
        <div className="space-y-6">
          <div className="rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Key" value={newTemplate.key || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, key: value }))} />
              <Field label="Name" value={newTemplate.name || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, name: value }))} />
              <Field label="Subject" value={newTemplate.subject || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, subject: value }))} />
              <Field label="Category" value={newTemplate.category || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, category: value }))} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="HTML Body" value={newTemplate.htmlBody || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, htmlBody: value }))} textarea />
              <Field label="Text Body" value={newTemplate.textBody || ''} onChange={(value) => setNewTemplate((prev) => ({ ...prev, textBody: value }))} textarea />
            </div>
            <button type="button" onClick={() => runAction('create-template', () => api.post('/admin/email-templates', newTemplate), 'Template created')} className="mt-4 inline-flex h-11 items-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"><Plus className="mr-2 h-4 w-4" />Create template</button>
          </div>

          <div className="space-y-4">
            {(data?.emailTemplates || []).map((template) => {
              const draft = templateDrafts[template._id] || template;
              return (
                <div key={template._id} className="rounded-[18px] border border-[var(--dashboard-border)] bg-white p-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Name" value={draft.name || ''} onChange={(value) => setTemplateDrafts((prev) => ({ ...prev, [template._id]: { ...draft, name: value } }))} />
                    <Field label="Subject" value={draft.subject || ''} onChange={(value) => setTemplateDrafts((prev) => ({ ...prev, [template._id]: { ...draft, subject: value } }))} />
                    <Field label="HTML Body" value={draft.htmlBody || ''} onChange={(value) => setTemplateDrafts((prev) => ({ ...prev, [template._id]: { ...draft, htmlBody: value } }))} textarea />
                    <Field label="Text Body" value={draft.textBody || ''} onChange={(value) => setTemplateDrafts((prev) => ({ ...prev, [template._id]: { ...draft, textBody: value } }))} textarea />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => saveTemplate(template._id)} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold text-slate-700"><Save className="h-4 w-4" /></button>
                    <button type="button" onClick={() => runAction(`toggle-template-${template._id}`, () => api.put(`/admin/email-templates/${template._id}`, { isActive: !template.isActive }), template.isActive ? 'Template deactivated' : 'Template activated')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">{template.isActive ? 'Deactivate' : 'Activate'}</button>
                    <button type="button" onClick={() => runAction(`test-template-${template._id}`, () => api.post(`/admin/email-templates/${template._id}/test`, {}), 'Test email sent')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold"><Mail className="mr-2 inline h-4 w-4" />Test send</button>
                    <button type="button" onClick={() => runAction(`delete-template-${template._id}`, () => api.delete(`/admin/email-templates/${template._id}`), 'Template deleted')} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </SectionCard>
  );

  const renderSystemStatus = () => (
    <SectionCard title="System Status" subtitle="Operational readiness for core platform services.">
      {loading ? (
        <SkeletonBlocks rows={4} />
      ) : data?.systemStatus ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[
            ['API', data.systemStatus.api.status, `${formatNumber(data.systemStatus.api.uptimeSeconds)} seconds uptime`, Wifi],
            ['Database', data.systemStatus.database.status, `readyState ${data.systemStatus.database.readyState}`, FileText],
            ['Uploads', data.systemStatus.uploads.status, data.systemStatus.uploads.path, BookOpen],
            ['Email', data.systemStatus.email.status, data.systemStatus.email.hostConfigured ? 'SMTP configured' : 'SMTP missing', Mail],
            ['Seeded Security', data.systemStatus.seeded.securitySettings ? 'ready' : 'missing', 'Security settings seed', Shield],
            ['Seeded Templates', data.systemStatus.seeded.emailTemplates ? 'ready' : 'missing', 'Email template seed', FileCog],
          ].map(([title, status, helper, Icon]) => (
            <div key={String(title)} className="rounded-[20px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--dashboard-primary-soft)] text-[var(--dashboard-primary)]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${String(status) === 'operational' || String(status) === 'ready' ? 'bg-[var(--dashboard-green-soft)] text-[var(--dashboard-green)]' : 'bg-[var(--dashboard-orange-soft)] text-[var(--dashboard-orange)]'}`}>{String(status)}</span>
              </div>
              <p className="mt-4 text-lg font-semibold text-[var(--dashboard-text-primary)]">{String(title)}</p>
              <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{String(helper)}</p>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Status unavailable" description="System health details will appear here when operational checks can be read." />
      )}
    </SectionCard>
  );

  const renderers: Record<AdminSection, () => React.ReactNode> = {
    overview: renderOverview,
    users: renderUsers,
    roles: renderRoles,
    stories: renderStories,
    comments: renderComments,
    tags: renderTags,
    activity: renderActivity,
    security: renderSecurity,
    mfa: renderMfa,
    'blocked-accounts': renderBlockedAccounts,
    settings: renderSettings,
    'security-settings': renderSecuritySettings,
    'email-templates': renderEmailTemplates,
    'system-status': renderSystemStatus,
  };

  return (
    <div className="space-y-6">
      {error ? <ErrorState title="Admin console unavailable" description={error} onRetry={loadDashboard} /> : null}
      {renderers[activeSection]()}

      {showCreateUserModal ? (
        <ModalShell
          title="Create account"
          onClose={() => setShowCreateUserModal(false)}
          widthClass="max-w-2xl"
          footer={
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreateUserModal(false)}
                className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={createUser}
                disabled={busyId === 'create-user'}
                className="inline-flex h-11 items-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                {busyId === 'create-user' ? 'Creating...' : 'Create account'}
              </button>
            </div>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name" value={newUser.name} onChange={(value) => setNewUser((prev) => ({ ...prev, name: value }))} placeholder="Alex Johnson" />
            <Field label="Email" value={newUser.email} onChange={(value) => setNewUser((prev) => ({ ...prev, email: value }))} placeholder="alex@example.com" />
            <Field label="Password" value={newUser.password} onChange={(value) => setNewUser((prev) => ({ ...prev, password: value }))} placeholder="Strong password" />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Role</span>
              <select
                className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm outline-none"
                value={newUser.role}
                onChange={(e) => setNewUser((prev) => ({ ...prev, role: e.target.value }))}
              >
                {['reader', 'author', 'editor', 'moderator', 'admin', 'super_admin'].map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Status</span>
              <select
                className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm outline-none"
                value={newUser.status}
                onChange={(e) => setNewUser((prev) => ({ ...prev, status: e.target.value }))}
              >
                {['active', 'invited', 'pending', 'suspended'].map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4 text-sm text-[var(--dashboard-text-secondary)]">
            The result will appear as a toast notification and the users table will refresh automatically after creation.
          </div>
        </ModalShell>
      ) : null}

      {showEditUserModal ? (
        <ModalShell
          title="Edit user"
          onClose={() => setShowEditUserModal(false)}
          widthClass="max-w-2xl"
          footer={
            <div className="flex items-center justify-end gap-3">
              <button type="button" onClick={() => setShowEditUserModal(false)} className="inline-flex h-11 items-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700">Cancel</button>
              <button type="button" onClick={saveUserEdit} className="inline-flex h-11 items-center rounded-2xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white"><Save className="mr-2 h-4 w-4" />Save changes</button>
            </div>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name" value={editUser.name} onChange={(value) => setEditUser((prev) => ({ ...prev, name: value }))} />
            <Field label="Email" value={editUser.email} onChange={(value) => setEditUser((prev) => ({ ...prev, email: value }))} />
            <Field label="Location" value={editUser.location} onChange={(value) => setEditUser((prev) => ({ ...prev, location: value }))} />
            <Field label="Website" value={editUser.website} onChange={(value) => setEditUser((prev) => ({ ...prev, website: value }))} />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Status</span>
              <select className="h-11 w-full rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm outline-none" value={editUser.status} onChange={(event) => setEditUser((prev) => ({ ...prev, status: event.target.value }))}>
                {['pending', 'active', 'suspended', 'invited', 'archived'].map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <Field label="Bio" value={editUser.bio} onChange={(value) => setEditUser((prev) => ({ ...prev, bio: value }))} textarea />
          </div>
        </ModalShell>
      ) : null}

      {showUserDetailModal && userDetail ? (
        <ModalShell
          title="User detail"
          onClose={() => setShowUserDetailModal(false)}
          widthClass="max-w-3xl"
          footer={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-[var(--dashboard-text-secondary)]">Last seen {userDetail.securityState.lastSeenAt ? formatRelativeDate(userDetail.securityState.lastSeenAt) : 'never'}</div>
              <button type="button" onClick={() => setShowUserDetailModal(false)} className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-[var(--dashboard-border)] px-4 text-sm font-semibold text-slate-700 sm:w-auto">Close</button>
            </div>
          }
        >
          <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <DashboardAvatar name={userDetail.user.name} src={userDetail.user.avatar} />
                <div>
                  <p className="text-lg font-semibold text-[var(--dashboard-text-primary)]">{userDetail.user.name}</p>
                  <p className="text-sm text-[var(--dashboard-text-secondary)]">{userDetail.user.email}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Role', userDetail.user.role],
                  ['Status', userDetail.user.status || 'active'],
                  ['Email', userDetail.securityState.isEmailVerified ? 'Verified' : 'Unverified'],
                  ['MFA', userDetail.securityState.mfaEnabled ? 'Enabled' : 'Disabled'],
                  ['Failed attempts', String(userDetail.securityState.failedLoginAttempts || 0)],
                  ['Session version', String(userDetail.securityState.sessionVersion || 0)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[18px] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.12em] text-[var(--dashboard-text-muted)]">{label}</p>
                    <p className="mt-2 text-sm font-semibold text-[var(--dashboard-text-primary)]">{value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-[18px] border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                <p className="font-semibold text-[var(--dashboard-text-primary)]">Recent activity</p>
                <div className="mt-3 space-y-3">
                  {userDetail.recentActivity.length ? userDetail.recentActivity.map((log) => (
                    <div key={log._id} className="rounded-2xl bg-white px-4 py-3 text-sm text-[var(--dashboard-text-secondary)]">
                      <p className="font-semibold text-[var(--dashboard-text-primary)]">{log.action}</p>
                      <p className="mt-1">{formatRelativeDate(log.createdAt)}</p>
                    </div>
                  )) : <p className="text-sm text-[var(--dashboard-text-secondary)]">No recent activity.</p>}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-[18px] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                <p className="font-semibold text-[var(--dashboard-text-primary)]">Content counts</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white px-4 py-3"><p className="text-xs uppercase tracking-[0.12em] text-[var(--dashboard-text-muted)]">Stories</p><p className="mt-2 text-lg font-semibold text-[var(--dashboard-text-primary)]">{userDetail.contentCounts.stories}</p></div>
                  <div className="rounded-2xl bg-white px-4 py-3"><p className="text-xs uppercase tracking-[0.12em] text-[var(--dashboard-text-muted)]">Comments</p><p className="mt-2 text-lg font-semibold text-[var(--dashboard-text-primary)]">{userDetail.contentCounts.comments}</p></div>
                </div>
              </div>
              <div className="rounded-[18px] bg-[var(--dashboard-surface-muted)] px-4 py-4">
                <p className="font-semibold text-[var(--dashboard-text-primary)]">Security posture</p>
                <p className="mt-3 text-sm text-[var(--dashboard-text-secondary)]">{userDetail.securityState.accountLocked || userDetail.securityState.permanentlyLocked ? `Locked: ${userDetail.securityState.lockReason || 'manual action'}` : 'Account is not currently locked.'}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => runAction(`detail-mfa-${userDetail.user._id}`, () => api.post(`/admin/users/${userDetail.user._id}/mfa-reset`), 'MFA reset')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Reset MFA</button>
                  <button type="button" onClick={() => runAction(`detail-logout-${userDetail.user._id}`, () => api.post(`/admin/users/${userDetail.user._id}/logout-all-sessions`), 'All sessions revoked')} className="rounded-xl border border-[var(--dashboard-border)] bg-white px-3 py-2 text-sm font-semibold">Force logout</button>
                </div>
              </div>
            </div>
          </div>
        </ModalShell>
      ) : null}
    </div>
  );
}
