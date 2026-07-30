import React from 'react';
import { ArrowRight, CheckCircle2, Code2, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brand, brandSignature } from '../../config/brand';

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  alternatePrompt: React.ReactNode;
  children: React.ReactNode;
  mode: 'login' | 'register';
}

const highlights = [
  'Protected accounts with email verification and MFA',
  'A clean space for technical writing and community learning',
  'Fast publishing flows built for developers',
];

export default function AuthShell({
  eyebrow,
  title,
  description,
  alternatePrompt,
  children,
  mode,
}: AuthShellProps) {
  const activityLabel = mode === 'login' ? 'Secure sign in' : 'Create your account';

  return (
    <main className="min-h-screen overflow-hidden bg-[#061426] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.22),transparent_30%),radial-gradient(circle_at_85%_25%,rgba(56,189,248,0.14),transparent_22%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />

      <div className="relative mx-auto flex min-h-screen max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <section className="hidden rounded-[32px] border border-white/10 bg-white/[0.03] p-8 shadow-[0_24px_80px_rgba(2,8,23,0.45)] backdrop-blur lg:flex lg:min-h-[720px] lg:flex-col lg:justify-between">
            <div>
              <Link to="/" className="inline-flex items-center gap-2 text-white">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                  <Code2 className="h-5 w-5 text-blue-400" />
                </span>
                <span className="text-xl font-semibold tracking-tight">{brand.name}</span>
              </Link>

              <div className="mt-12">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-100">
                  <Sparkles className="h-4 w-4 text-blue-300" />
                  {activityLabel}
                </span>

                <h1 className="mt-6 max-w-lg text-5xl font-semibold tracking-tight leading-[1.05]">
                  Write boldly.
                  <br />
                  Publish safely.
                  <br />
                  <span className="text-blue-400">Grow together.</span>
                </h1>

                <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                  {brand.name} brings developer publishing, community discovery, and account
                  security into one polished platform.
                </p>
                <p className="mt-4 text-sm uppercase tracking-[0.18em] text-blue-200/80">
                  {brandSignature}
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <div className="rounded-[28px] border border-white/10 bg-[#081321]/90 p-5 shadow-[0_18px_48px_rgba(2,8,23,0.35)]">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-300" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>

                <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
                  <p className="text-sm text-blue-300">session.start({'{'}</p>
                  <p className="pl-4 text-sm text-slate-300">identity: "verified",</p>
                  <p className="pl-4 text-sm text-slate-300">protection: "mfa-ready",</p>
                  <p className="pl-4 text-sm text-slate-300">community: "developers"</p>
                  <p className="text-sm text-blue-300">{'}'});</p>
                </div>
              </div>

              <div className="space-y-4">
                {highlights.map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-blue-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-6 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-blue-400" />
                  MFA protected
                </span>
                <span className="inline-flex items-center gap-2">
                  <ArrowRight className="h-4 w-4 text-blue-400" />
                  Built for modern teams
                </span>
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center py-8 lg:py-12">
            <div className="w-full max-w-[560px] rounded-[32px] border border-white/10 bg-white shadow-[0_24px_80px_rgba(2,8,23,0.22)]">
              <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
                <Link to="/" className="inline-flex items-center gap-2 text-slate-950 lg:hidden">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white">
                    <Code2 className="h-5 w-5 text-blue-400" />
                  </span>
                  <span className="text-lg font-semibold tracking-tight">{brand.name}</span>
                </Link>

                <div className="mt-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-600">
                    {eyebrow}
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                    {title}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                    {description}
                  </p>
                  <div className="mt-4 text-sm text-slate-500">{alternatePrompt}</div>
                </div>
              </div>

              <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
