import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { cn, formatNumber, formatPercent, getInitials, normalizeImageUrl } from '../../utils/dashboard';
import { Sparkline } from './DashboardCharts';

export function DashboardAvatar({
  name,
  src,
  size = 'md',
}: {
  name?: string | null;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass = size === 'lg' ? 'h-14 w-14 text-base' : size === 'sm' ? 'h-9 w-9 text-xs' : 'h-11 w-11 text-sm';
  const imageSrc = normalizeImageUrl(src);

  if (imageSrc) {
    return <img src={imageSrc} alt={name || 'Avatar'} className={cn('rounded-full object-cover', sizeClass)} />;
  }

  return (
    <div className={cn('flex items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700', sizeClass)}>
      {getInitials(name)}
    </div>
  );
}

export function SectionCard({
  title,
  action,
  children,
  subtitle,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('rounded-[20px] border border-[var(--dashboard-border)] bg-white p-5 shadow-[var(--dashboard-shadow)] xl:p-6', className)}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-[var(--dashboard-text-primary)] xl:text-[18px]">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MetricCard({
  label,
  value,
  change,
  helper = 'from last month',
  icon: Icon,
  iconTone,
  sparkline,
}: {
  label: string;
  value: number | string | null | undefined;
  change?: number | null;
  helper?: string;
  icon: LucideIcon;
  iconTone: { soft: string; strong: string };
  sparkline: number[];
}) {
  const formattedValue = typeof value === 'number' ? formatNumber(value) : value ?? '--';

  return (
    <div className="rounded-[20px] border border-[var(--dashboard-border)] bg-white p-5 shadow-[var(--dashboard-shadow)] transition duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-4">
        <span
          className="inline-flex h-14 w-14 items-center justify-center rounded-[16px]"
          style={{ backgroundColor: iconTone.soft, color: iconTone.strong }}
        >
          <Icon className="h-6 w-6" />
        </span>
        <Sparkline values={sparkline} color={iconTone.strong} />
      </div>

      <p className="mt-5 text-[14px] font-medium text-[var(--dashboard-text-secondary)]">{label}</p>
      <p className="mt-2 text-[30px] font-semibold leading-none tracking-tight text-[var(--dashboard-text-primary)] xl:text-[32px]">{formattedValue}</p>

      <div className="mt-5 flex items-center gap-2 text-sm">
        <span className={cn('font-semibold', change !== undefined && change !== null && change >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
          {change === undefined || change === null ? '--' : formatPercent(change)}
        </span>
        <span className="text-[var(--dashboard-text-secondary)]">{helper}</span>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-dashed border-[var(--dashboard-border-strong)] bg-[var(--dashboard-surface-muted)] px-6 py-10 text-center">
      <h3 className="text-lg font-semibold text-[var(--dashboard-text-primary)]">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-[var(--dashboard-text-secondary)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-[20px] border border-[var(--dashboard-red-soft)] bg-[var(--dashboard-red-soft)]/40 px-6 py-8">
      <h3 className="text-lg font-semibold text-[var(--dashboard-text-primary)]">{title}</h3>
      <p className="mt-2 text-sm text-[var(--dashboard-text-secondary)]">{description}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function QuickActionRow({
  icon: Icon,
  tone,
  title,
  subtitle,
  onClick,
}: {
  icon: LucideIcon;
  tone: { soft: string; strong: string };
  title: string;
  subtitle: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-[18px] border border-[var(--dashboard-border)] bg-white px-4 py-4 text-left transition hover:border-blue-200 hover:shadow-sm"
    >
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px]" style={{ backgroundColor: tone.soft, color: tone.strong }}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--dashboard-text-primary)]">{title}</p>
        <p className="truncate text-sm text-[var(--dashboard-text-secondary)]">{subtitle}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-slate-400" />
    </button>
  );
}

export function SkeletonBlocks({ rows = 1, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-2xl bg-slate-100" />
      ))}
    </div>
  );
}
