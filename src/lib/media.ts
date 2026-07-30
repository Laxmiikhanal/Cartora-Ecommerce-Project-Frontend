const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80';

const API_ORIGIN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_ORIGIN) ||
  'http://localhost:5000';

function normalizeImagePath(imagePath: string) {
  return imagePath.trim().replace(/\\/g, '/');
}

export function resolveImageUrl(imagePath?: string | null) {
  if (!imagePath) {
    return FALLBACK_COVER;
  }

  const normalizedPath = normalizeImagePath(imagePath);

  if (normalizedPath.startsWith('data:')) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('uploads/')) {
    return `${API_ORIGIN}/${normalizedPath}`;
  }

  if (normalizedPath.startsWith('/uploads/')) {
    return `${API_ORIGIN}${normalizedPath}`;
  }

  if (!normalizedPath.startsWith('/')) {
    return `${API_ORIGIN}/uploads/${normalizedPath}`;
  }

  return normalizedPath;
}

export function getAuthorAvatar(name: string, avatar?: string | null) {
  if (avatar) {
    return resolveImageUrl(avatar);
  }

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1677ff&color=ffffff`;
}

export function extractExcerpt(content: string, maxLength = 120) {
  const plainText = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

  if (plainText.length <= maxLength) {
    return plainText;
  }

  return `${plainText.slice(0, maxLength).trim()}...`;
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value
  );
}

export function formatStoryDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function estimateReadTime(content: string) {
  const wordCount = content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(wordCount / 220));
}
