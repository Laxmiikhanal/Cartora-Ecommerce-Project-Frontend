export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'reader' | 'author' | 'editor' | 'moderator' | 'admin' | 'super_admin' | 'user';
  permissions?: string[];
  status?: 'pending' | 'active' | 'suspended' | 'invited' | 'archived';
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
  };
  preferences?: UserPreferences;
  isEmailVerified?: boolean;
  emailVerifiedAt?: string;
  mfaEnabled?: boolean;
  permanentlyLocked?: boolean;
  accountLocked?: boolean;
  lockReason?: string | null;
  lastLoginAt?: string;
  lastSeenAt?: string;
  lockUntil?: string;
  failedLoginAttempts?: number;
  sessionVersion?: number;
  createdAt: string;
}

export interface AdminUserDetailResponse {
  user: User;
  securityState: {
    accountLocked?: boolean;
    permanentlyLocked?: boolean;
    lockReason?: string | null;
    lockUntil?: string;
    failedLoginAttempts?: number;
    mfaEnabled?: boolean;
    isEmailVerified?: boolean;
    lastLoginAt?: string;
    lastSeenAt?: string;
    passwordLastChanged?: string;
    sessionVersion?: number;
  };
  contentCounts: {
    stories: number;
    comments: number;
  };
  recentActivity: ActivityLog[];
}

export interface SecuritySettingsState {
  requireAdminMFA: boolean;
  passwordExpiryDays: number;
  maxLoginAttempts: number;
  lockoutDurationMinutes: number;
  sessionTimeoutMinutes: number;
  enforceIpAllowlist?: boolean;
  ipAllowlist?: string[];
  ipBlocklist?: string[];
  rateLimits: Record<string, { windowMs: number; maxRequests: number }>;
}

export interface Blog {
  _id: string;
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  coverImage: string;
  author: User;
  category?: string;
  tags: string[];
  status?: 'draft' | 'published' | 'archived';
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  reviewStatus?: 'pending' | 'approved' | 'changes_requested' | 'rejected';
  readTime: number;
  views?: number;
  likes: number;
  bookmarks?: number;
  commentsCount?: number;
  hasLiked?: boolean;
  hasBookmarked?: boolean;
  publishedAt?: string;
  scheduledFor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  editor: {
    compactMode: boolean;
    autoSave: boolean;
    defaultStoryStatus: 'draft' | 'published' | 'archived';
  };
  notifications: {
    emailComments: boolean;
    emailLikes: boolean;
    productUpdates: boolean;
  };
  privacy: {
    showEmail: boolean;
    showLocation: boolean;
    profileVisibility: 'public' | 'private';
  };
}

export interface UserSecuritySummary {
  mfaEnabled: boolean;
  isEmailVerified: boolean;
  emailVerifiedAt?: string;
  lastLoginAt?: string;
  lastSeenAt?: string;
  accountLocked?: boolean;
  permanentlyLocked?: boolean;
  lockReason?: string | null;
}

export interface WorkspaceComment {
  _id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  status?: string;
  blog: string;
  blogTitle: string;
  blogAuthorName?: string | null;
  canDelete?: boolean;
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
}

export interface Role {
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  editable?: boolean;
  createdAt: string;
}

export interface Notification {
  _id: string;
  title: string;
  body?: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  href?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  accentColor?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tag {
  _id: string;
  name: string;
  slug: string;
  usageCount: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ModerationCase {
  _id: string;
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  reason: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
  blog: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  _id: string;
  user?: {
    _id: string;
    name: string;
    email: string;
  };
  action: string;
  status: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  eventCategory?: string;
  endpoint?: string;
  method?: string;
  createdAt: string;
}

export interface SecurityMetrics {
  failedLogins: number;
  activeUsers: number;
  lockedAccounts: number;
  mfaEnabled: number;
  totalUsers: number;
  lastUpdated: string;
  securityScore: number;
  deviceFingerprints: {
    browser: string;
    os: string;
    device: string;
    count: number;
  }[];
  loginPatterns: {
    hour: number;
    count: number;
    success: number;
    failure: number;
  }[];
  geoData: {
    country: string;
    city: string;
    count: number;
    suspicious: boolean;
  }[];
  threatScore: number;
  riskFactors: {
    type: string;
    severity: 'high' | 'medium' | 'low';
    description: string;
  }[];
}

export interface SecurityAlert {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  status: 'new' | 'investigating' | 'resolved';
  details: {
    location?: string;
    ipAddress?: string;
    userAgent?: string;
    userId?: string;
    actionTaken?: string;
    deviceFingerprint?: string;
    geoData?: {
      country: string;
      city: string;
      latitude: number;
      longitude: number;
      isp: string;
      timezone: string;
    };
    riskScore?: number;
    anomalyDetails?: {
      type: string;
      confidence: number;
      evidence: string[];
    };
  };
}

export interface EmailTemplate {
  _id: string;
  key: string;
  name: string;
  subject: string;
  htmlBody?: string;
  textBody?: string;
  category?: string;
  variables?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SystemSetting {
  _id: string;
  key: string;
  value: unknown;
  category: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminCommentQueueItem extends Comment {
  status?: 'visible' | 'flagged' | 'hidden' | 'deleted';
  isPinned?: boolean;
  moderatedAt?: string;
  blog?: {
    _id: string;
    title: string;
    author?: {
      _id: string;
      name: string;
      email?: string;
      avatar?: string;
    };
  } | string;
}

export interface AdminSystemStatus {
  checkedAt: string;
  api: { status: string; uptimeSeconds: number };
  database: { status: string; readyState: number };
  uploads: { status: string; path: string };
  email: { status: string; hostConfigured: boolean };
  seeded: {
    securitySettings: boolean;
    generalSettings: boolean;
    emailTemplates: boolean;
  };
}
