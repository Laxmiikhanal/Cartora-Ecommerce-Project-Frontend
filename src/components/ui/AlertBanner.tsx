import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

interface AlertBannerProps {
  tone?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  action?: React.ReactNode;
  className?: string;
}

const toneMap = {
  success: {
    wrapper: 'border-emerald-200 bg-emerald-50/90 text-emerald-900',
    icon: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    wrapper: 'border-rose-200 bg-rose-50/90 text-rose-900',
    icon: 'text-rose-600',
    Icon: XCircle,
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50/90 text-amber-900',
    icon: 'text-amber-600',
    Icon: AlertTriangle,
  },
  info: {
    wrapper: 'border-blue-200 bg-blue-50/90 text-blue-900',
    icon: 'text-blue-600',
    Icon: Info,
  },
};

export default function AlertBanner({
  tone = 'info',
  title,
  message,
  action,
  className = '',
}: AlertBannerProps) {
  const config = toneMap[tone];
  const Icon = config.Icon;

  return (
    <div
      className={`alert-surface flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_10px_30px_rgba(15,23,42,0.06)] ${config.wrapper} ${className}`}
      aria-live="polite"
    >
      <Icon className={`mt-0.5 h-5 w-5 flex-none ${config.icon}`} />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-semibold">{title}</p> : null}
        <p className="text-sm leading-6">{message}</p>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}
