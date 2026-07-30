import api from '../lib/axios';
import type {
  ActivityLog,
  AdminUserDetailResponse,
  AdminCommentQueueItem,
  AdminSystemStatus,
  Blog,
  Category,
  EmailTemplate,
  Role,
  SecuritySettingsState,
  SecurityMetrics,
  SystemSetting,
  Tag,
  User,
} from '../types';

export interface AdminOverviewResponse {
  totals: {
    users: number;
    stories: number;
    comments: number;
    roles: number;
    likes: number;
    bookmarks: number;
    categories: number;
    tags: number;
  };
  trends: {
    users: Array<{ label: string; value: number }>;
    stories: Array<{ label: string; value: number }>;
    comments: Array<{ label: string; value: number }>;
  };
  topStories: Blog[];
  recentActivities: ActivityLog[];
  security: {
    failedLogins: number;
    lockedAccounts: number;
    mfaEnabled: number;
    totalUsers: number;
    securityScore: number;
  };
  settings: any;
}

export interface AdminDashboardData {
  overview: AdminOverviewResponse | null;
  users: User[];
  roles: Array<Role & { usageCount?: number }>;
  blogs: Blog[];
  comments: AdminCommentQueueItem[];
  categories: Category[];
  tags: Tag[];
  activityLogs: ActivityLog[];
  settings: SystemSetting[];
  securitySettings: any;
  securityMetrics: (SecurityMetrics & { adoptionByRole?: Record<string, { total: number; mfaEnabled: number }>; recentIncidents?: ActivityLog[] }) | null;
  emailTemplates: EmailTemplate[];
  systemStatus: AdminSystemStatus | null;
  permissions: Array<{ key: string; category: string; description: string }>;
}

export interface AdminActivityResponse {
  logs: ActivityLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AdminUsersResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [
    overviewResult,
    usersResult,
    rolesResult,
    blogsResult,
    commentsResult,
    categoriesResult,
    tagsResult,
    activityResult,
    settingsResult,
    securitySettingsResult,
    securityMetricsResult,
    emailTemplatesResult,
    systemStatusResult,
    permissionsResult,
  ] = await Promise.allSettled([
    api.get('/admin/stats'),
    api.get('/admin/users', { params: { page: 1, limit: 100 } }),
    api.get('/admin/roles'),
    api.get('/admin/blogs', { params: { page: 1, limit: 100 } }),
    api.get('/admin/comments', { params: { page: 1, limit: 100 } }),
    api.get('/admin/categories'),
    api.get('/admin/tags'),
    api.get('/admin/activity', { params: { page: 1, limit: 20 } }),
    api.get('/admin/settings'),
    api.get('/security/settings'),
    api.get('/admin/security/metrics'),
    api.get('/admin/email-templates'),
    api.get('/admin/system-status'),
    api.get('/admin/roles/permissions'),
  ]);

  return {
    overview: overviewResult.status === 'fulfilled' ? overviewResult.value.data.overview : null,
    users: usersResult.status === 'fulfilled' ? usersResult.value.data.users || [] : [],
    roles: rolesResult.status === 'fulfilled' ? rolesResult.value.data.roles || [] : [],
    blogs: blogsResult.status === 'fulfilled' ? blogsResult.value.data.blogs || [] : [],
    comments: commentsResult.status === 'fulfilled' ? commentsResult.value.data.comments || [] : [],
    categories: categoriesResult.status === 'fulfilled' ? categoriesResult.value.data.categories || [] : [],
    tags: tagsResult.status === 'fulfilled' ? tagsResult.value.data.tags || [] : [],
    activityLogs: activityResult.status === 'fulfilled' ? activityResult.value.data.logs || [] : [],
    settings: settingsResult.status === 'fulfilled' ? settingsResult.value.data.settings || [] : [],
    securitySettings: securitySettingsResult.status === 'fulfilled' ? securitySettingsResult.value.data.settings : null,
    securityMetrics: securityMetricsResult.status === 'fulfilled' ? securityMetricsResult.value.data.metrics : null,
    emailTemplates: emailTemplatesResult.status === 'fulfilled' ? emailTemplatesResult.value.data.templates || [] : [],
    systemStatus: systemStatusResult.status === 'fulfilled' ? systemStatusResult.value.data.status : null,
    permissions: permissionsResult.status === 'fulfilled' ? permissionsResult.value.data.permissions || [] : [],
  };
}

export async function getAdminActivityLogs(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  method?: string;
  eventCategory?: string;
} = {}): Promise<AdminActivityResponse> {
  const response = await api.get('/admin/activity', {
    params: {
      page: params.page || 1,
      limit: params.limit || 20,
      ...(params.search ? { search: params.search } : {}),
      ...(params.status && params.status !== 'all' ? { status: params.status } : {}),
      ...(params.method && params.method !== 'all' ? { method: params.method } : {}),
      ...(params.eventCategory && params.eventCategory !== 'all' ? { eventCategory: params.eventCategory } : {}),
    },
  });

  return {
    logs: response.data.logs || [],
    pagination: response.data.pagination || {
      page: 1,
      limit: params.limit || 20,
      total: response.data.total || 0,
      pages: 1,
    },
  };
}

export async function getAdminUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  mfaStatus?: string;
  verified?: string;
  locked?: string;
} = {}): Promise<AdminUsersResponse> {
  const response = await api.get('/admin/users', { params });
  return {
    users: response.data.users || [],
    pagination: response.data.pagination || {
      page: params.page || 1,
      limit: params.limit || 20,
      total: response.data.total || 0,
      pages: 1,
    },
  };
}

export async function getAdminUserDetail(id: string): Promise<AdminUserDetailResponse> {
  const response = await api.get(`/admin/users/${id}`);
  return response.data;
}

export async function updateSecuritySettings(settings: SecuritySettingsState): Promise<SecuritySettingsState> {
  const response = await api.put('/security/settings', settings);
  return response.data.settings;
}
