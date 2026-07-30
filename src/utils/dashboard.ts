import { formatDistanceToNowStrict, format } from 'date-fns';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  }

  if (Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K`;
  }

  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function formatShortDate(value: string | Date | null | undefined) {
  if (!value) {
    return '--';
  }

  return format(new Date(value), 'MMM d');
}

export function formatDisplayDate(value: string | Date | null | undefined) {
  if (!value) {
    return '--';
  }

  return format(new Date(value), 'MMM d, yyyy');
}

export function formatRelativeDate(value: string | Date | null | undefined) {
  if (!value) {
    return '--';
  }

  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function getInitials(name?: string | null) {
  if (!name) {
    return 'CT';
  }

  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function normalizeImageUrl(path?: string | null) {
  if (!path) {
    return '';
  }

  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }

  if (path.startsWith('/uploads')) {
    return `http://localhost:5000${path}`;
  }

  if (path.startsWith('uploads/')) {
    return `http://localhost:5000/${path}`;
  }

  return path;
}

export function estimatePercentChange(current: number, previous: number) {
  if (!previous) {
    return current > 0 ? 100 : 0;
  }

  return ((current - previous) / previous) * 100;
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function buildSparkline(values: number[], points = 12) {
  if (!values.length) {
    return Array.from({ length: points }, (_, index) => 20 + index * 3);
  }

  if (values.length >= points) {
    return values.slice(values.length - points);
  }

  const first = values[0];
  const padding = Array.from({ length: points - values.length }, () => first);
  return [...padding, ...values];
}
