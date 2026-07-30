import api from '../lib/axios';
import type { Blog, UserPreferences, UserSecuritySummary, WorkspaceComment } from '../types';

export interface WorkspaceMetrics {
  published: number;
  drafts: number;
  archived: number;
  views: number;
  likes: number;
  comments: number;
  bookmarks: number;
}

export interface WorkspaceChartPoint {
  label: string;
  views: number;
  likes: number;
  comments: number;
  bookmarks: number;
}

export interface WorkspaceDashboardData {
  metrics: WorkspaceMetrics;
  recentStories: Blog[];
  recentComments: WorkspaceComment[];
  chartSeries: WorkspaceChartPoint[];
  topStories: Blog[];
}

export interface WorkspaceStatsResponse {
  metrics: WorkspaceMetrics;
  chartSeries: WorkspaceChartPoint[];
  topStories: Blog[];
}

export async function getWorkspaceDashboard() {
  const { data } = await api.get<WorkspaceDashboardData>('/users/me/dashboard');
  return data;
}

export async function getWorkspaceStories(params?: Record<string, string>) {
  const { data } = await api.get<{ stories: Blog[] }>('/users/me/stories', { params });
  return data.stories;
}

export async function getWorkspaceBookmarks(search?: string) {
  const { data } = await api.get<{ stories: Blog[] }>('/users/me/bookmarks', { params: { search } });
  return data.stories;
}

export async function getWorkspaceLikes(search?: string) {
  const { data } = await api.get<{ stories: Blog[] }>('/users/me/likes', { params: { search } });
  return data.stories;
}

export async function getWorkspaceComments(view: 'received' | 'authored') {
  const { data } = await api.get<{ comments: WorkspaceComment[] }>(`/users/me/comments/${view}`);
  return data.comments;
}

export async function getWorkspaceStats() {
  const { data } = await api.get<WorkspaceStatsResponse>('/users/me/stats');
  return data;
}

export async function getWorkspaceSecurity() {
  const { data } = await api.get<{ security: UserSecuritySummary }>('/users/me/security');
  return data.security;
}

export async function getWorkspaceSettings() {
  const { data } = await api.get<{ preferences: UserPreferences }>('/users/me/settings');
  return data.preferences;
}

export async function updateWorkspaceSettings(preferences: UserPreferences) {
  const { data } = await api.put<{ preferences: UserPreferences }>('/users/me/settings', { preferences });
  return data.preferences;
}

export async function exportWorkspaceProfile() {
  const { data } = await api.get('/users/me/export');
  return data;
}

export async function importWorkspaceProfile(payload: {
  profile?: {
    name?: string;
    bio?: string;
    location?: string;
    website?: string;
    socialLinks?: {
      twitter?: string;
      github?: string;
      linkedin?: string;
    };
  };
  preferences?: UserPreferences;
}) {
  const { data } = await api.post('/users/me/import', payload);
  return data;
}

export async function toggleStoryLike(storyId: string, hasLiked?: boolean) {
  if (hasLiked) {
    const { data } = await api.delete<{ likes: number; hasLiked: boolean }>(`/blogs/${storyId}/like`);
    return data;
  }

  const { data } = await api.post<{ likes: number; hasLiked: boolean }>(`/blogs/${storyId}/like`);
  return data;
}

export async function toggleStoryBookmark(storyId: string, hasBookmarked?: boolean) {
  if (hasBookmarked) {
    const { data } = await api.delete<{ bookmarks: number; hasBookmarked: boolean }>(`/blogs/${storyId}/bookmark`);
    return data;
  }

  const { data } = await api.post<{ bookmarks: number; hasBookmarked: boolean }>(`/blogs/${storyId}/bookmark`);
  return data;
}

export async function archiveStory(storyId: string) {
  await api.delete(`/blogs/${storyId}`);
}

export async function deleteComment(blogId: string, commentId: string) {
  await api.delete(`/blogs/${blogId}/comments/${commentId}`);
}
