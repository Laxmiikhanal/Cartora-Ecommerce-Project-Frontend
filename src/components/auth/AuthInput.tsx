import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  error?: string;
}

const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(function AuthInput(
  { label, icon: Icon, error, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`h-[52px] w-full rounded-xl border bg-white pl-11 pr-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
            error
              ? 'border-rose-400 shadow-[0_0_0_4px_rgba(240,68,56,0.10)]'
              : 'border-slate-200 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(22,119,255,0.12)]'
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p id={errorId} aria-live="polite" className="mt-2 text-sm text-rose-600">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export default AuthInput;
