import type { User } from '../types';

export const roleLabels: Record<string, string> = {
  reader: 'Reader',
  author: 'Author',
  editor: 'Editor',
  moderator: 'Moderator',
  admin: 'Admin',
  super_admin: 'Super Admin',
  user: 'Author',
};

export function normalizeRole(role?: string) {
  return role === 'user' ? 'author' : role || 'reader';
}

export function getUserPermissions(user?: User | null) {
  return user?.permissions || [];
}

export function hasPermission(user: User | null | undefined, permission: string) {
  if (!user) {
    return false;
  }

  const role = normalizeRole(user.role);
  if (role === 'admin' || role === 'super_admin') {
    return true;
  }

  return getUserPermissions(user).includes(permission);
}

export function isAdminUser(user: User | null | undefined) {
  if (!user) {
    return false;
  }

  const role = normalizeRole(user.role);
  return role === 'admin' || role === 'super_admin';
}

export function canAccessAdmin(user: User | null | undefined) {
  return isAdminUser(user);
}
