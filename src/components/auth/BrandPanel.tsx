import React from 'react';
import { Code2 } from 'lucide-react';
import { brand, brandSignature } from '../../config/brand';

interface BrandPanelProps {
  mode: 'login' | 'register';
  onSwitch: () => void;
}

export default function BrandPanel({ mode, onSwitch }: BrandPanelProps) {
  const isLogin = mode === 'login';
  const heading = isLogin ? 'New here?' : 'Welcome back';
  const text = isLogin
    ? 'Create your Cartora account and start publishing polished developer stories.'
    : 'Sign in to continue writing, curating, and growing your technical presence.';
  const buttonLabel = isLogin ? 'Create account' : 'Sign in';

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-[linear-gradient(180deg,#061426_0%,#0a1d36_100%)] p-10 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.14),transparent_28%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:68px_68px] opacity-20" />

      <div className="relative my-auto">
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
            <Code2 className="h-5 w-5 text-blue-400" />
          </span>
          <span className="text-xl font-semibold tracking-tight">{brand.name}</span>
        </div>

        <div className="mt-12 max-w-xs">
          <h2 className="text-4xl font-semibold tracking-tight">{heading}</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">{text}</p>
          <p className="mt-4 text-sm uppercase tracking-[0.18em] text-blue-200/80">
            {brandSignature}
          </p>
          <button
            type="button"
            onClick={onSwitch}
            className="mt-8 inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
