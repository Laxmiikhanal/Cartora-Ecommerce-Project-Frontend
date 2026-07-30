import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Copy, Loader2, LogOut, ShieldCheck, Smartphone } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { brand } from '../config/brand';

interface MFAForm {
  token: string;
}

export default function SetupMFA() {
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const navigate = useNavigate();
  const { logout, completeSession } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MFAForm>();

  useEffect(() => {
    setupMFA();
  }, []);

  const setupMFA = async () => {
    const tempToken = localStorage.getItem('tempAuthToken');
    if (!tempToken) {
      navigate('/login');
      return;
    }

    try {
      const { data } = await api.post('/auth/mfa/enable');
      setQrCode(data.qrCode);
      setSecret(data.secret);
    } catch {
      toast.error('Failed to set up MFA');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      toast.success('Recovery code copied');
    } catch {
      toast.error('Could not copy secret');
    }
  };

  const onSubmit = async ({ token }: MFAForm) => {
    try {
      setVerifying(true);
      const normalized = token.replace(/\D/g, '').slice(0, 6);

      if (normalized.length !== 6) {
        toast.error('Please enter a 6-digit code');
        return;
      }

      const { data } = await api.post('/auth/mfa/verify', { token: normalized });
      if (data.token && data.user) {
        completeSession(data.token, data.user);
      } else {
        localStorage.removeItem('tempAuthToken');
      }
      toast.success('MFA enabled successfully');
      const redirectPath = localStorage.getItem('redirectPath') || '/dashboard';
      localStorage.removeItem('redirectPath');
      navigate(redirectPath);
    } catch (error: any) {
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#061426] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.22),transparent_30%),radial-gradient(circle_at_85%_25%,rgba(56,189,248,0.14),transparent_22%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />
        <div className="relative flex min-h-screen items-center justify-center px-4">
          <div className="text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-400" />
            <p className="mt-4 text-sm text-slate-300">Preparing your MFA setup...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#061426] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.22),transparent_30%),radial-gradient(circle_at_85%_25%,rgba(56,189,248,0.14),transparent_22%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />

      <div className="relative mx-auto flex min-h-screen max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[0.96fr_1.04fr] lg:items-center">
          <section className="hidden rounded-[32px] border border-white/10 bg-white/[0.03] p-8 shadow-[0_24px_80px_rgba(2,8,23,0.45)] backdrop-blur lg:flex lg:min-h-[720px] lg:flex-col lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-3 text-white">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                  <ShieldCheck className="h-5 w-5 text-blue-400" />
                </span>
                <span className="text-xl font-semibold tracking-tight">{brand.name}</span>
              </div>

              <div className="mt-12">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-100">
                  <ShieldCheck className="h-4 w-4 text-blue-300" />
                  Account protection
                </span>
                <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-[1.05] tracking-tight">
                  Secure your login.
                  <br />
                  Verify your device.
                  <br />
                  <span className="text-blue-400">Protect your stories.</span>
                </h1>
                <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                  Connect your authenticator app to add a strong second layer of protection to your {brand.name} account.
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-[#081321]/90 p-5 shadow-[0_18px_48px_rgba(2,8,23,0.35)]">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5 text-sm">
                <p className="text-blue-300">auth.security.enable({'{'}</p>
                <p className="pl-4 text-slate-300">method: "totp",</p>
                <p className="pl-4 text-slate-300">device: "verified",</p>
                <p className="pl-4 text-slate-300">status: "mfa_ready"</p>
                <p className="text-blue-300">{'}'});</p>
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center py-8 lg:py-12">
            <div className="w-full max-w-[620px] rounded-[32px] border border-white/10 bg-white shadow-[0_24px_80px_rgba(2,8,23,0.22)]">
              <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-600">Multi-factor setup</p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                      Enable authenticator protection
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                      Scan the QR code, then confirm with a 6-digit code from your authenticator app.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Exit
                  </button>
                </div>
              </div>

              <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-8">
                <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                        <Smartphone className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-950">Step 1</p>
                        <p className="text-sm text-slate-500">Scan with Google Authenticator</p>
                      </div>
                    </div>
                    <div className="rounded-[20px] border border-slate-200 bg-white p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
                      <img src={qrCode} alt="MFA QR code" className="mx-auto h-52 w-52 max-w-full object-contain" />
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">Step 2</p>
                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        If you can&apos;t scan the code, use this manual setup key in your authenticator app.
                      </p>
                      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
                        <code className="block min-w-0 flex-1 overflow-hidden break-all whitespace-normal text-sm font-semibold tracking-[0.18em] text-slate-950">
                          {secret}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:text-blue-600 sm:self-auto"
                          aria-label="Copy MFA secret"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
                      <label htmlFor="token" className="block text-sm font-semibold text-slate-950">
                        Step 3: Verify your 6-digit code
                      </label>
                      <p className="mt-2 text-sm text-slate-500">
                        Enter the current time-based code from your authenticator app.
                      </p>
                      <input
                        {...register('token', {
                          required: 'Verification code is required',
                          validate: {
                            format: (value) => /^\d{6}$/.test(value) || 'Must be exactly 6 digits',
                            digits: (value) => !/\D/.test(value) || 'Must contain only numbers',
                          },
                        })}
                        id="token"
                        type="text"
                        maxLength={6}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        placeholder="000000"
                        className="mt-4 block h-14 w-full rounded-2xl border border-slate-200 px-4 text-center text-2xl font-semibold tracking-[0.4em] text-slate-950 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      />
                      {errors.token ? <p className="mt-2 text-sm text-rose-600">{errors.token.message}</p> : null}

                      <button
                        type="submit"
                        disabled={verifying}
                        className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {verifying ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Enable MFA
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
