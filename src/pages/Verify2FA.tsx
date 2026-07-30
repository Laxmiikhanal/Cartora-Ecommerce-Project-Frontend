import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { brand } from '../config/brand';

interface Verify2FAForm {
  token: string;
}

export default function Verify2FA() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Verify2FAForm>();
  const [verifying, setVerifying] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { email, password } = location.state || {};

  useEffect(() => {
    const tempToken = localStorage.getItem('tempAuthToken');
    if ((!email || !password) && !tempToken) {
      navigate('/login');
    }
  }, [email, password, navigate]);

  const onSubmit = async ({ token }: Verify2FAForm) => {
    try {
      setVerifying(true);
      const normalized = token.replace(/\D/g, '').slice(0, 6);
      const response = await login(
        email,
        password,
        { captchaToken: '', captchaAnswer: '' },
        normalized
      );

      if (response?.token && !response?.setupMfa && !response?.requiresMfa) {
        navigate('/');
      } else if (response?.setupMfa) {
        navigate('/setup-mfa');
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setVerifying(false);
    }
  };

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
                  Secure verification
                </span>
                <h1 className="mt-6 max-w-lg text-5xl font-semibold leading-[1.05] tracking-tight">
                  Confirm your identity.
                  <br />
                  Keep access trusted.
                  <br />
                  <span className="text-blue-400">Stay protected.</span>
                </h1>
                <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">
                  Enter the code from your authenticator app to finish signing in securely.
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
                <p className="text-blue-300">session.verify({'{'}</p>
                <p className="pl-4 text-slate-300">method: "totp",</p>
                <p className="pl-4 text-slate-300">confidence: "high",</p>
                <p className="pl-4 text-slate-300">status: "challenge_pending"</p>
                <p className="text-blue-300">{'}'});</p>
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center py-8 lg:py-12">
            <div className="w-full max-w-[560px] rounded-[32px] border border-white/10 bg-white shadow-[0_24px_80px_rgba(2,8,23,0.22)]">
              <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to login
                </button>

                <div className="mt-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-600">Two-factor check</p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                    Verify your sign in
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                    Enter the 6-digit code from your authenticator app to continue into your account.
                  </p>
                </div>
              </div>

              <div className="px-6 py-6 sm:px-8 sm:py-8">
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-950">Authenticator challenge</p>
                      <p className="text-sm text-slate-500">Use the active time-based code from your device</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                      <label htmlFor="token" className="block text-sm font-semibold text-slate-950">
                        Verification code
                      </label>
                      <input
                        {...register('token', {
                          required: 'Verification code is required',
                          pattern: {
                            value: /^\d{6}$/,
                            message: 'Must be a 6-digit code',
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
                    </div>

                    <button
                      type="submit"
                      disabled={verifying}
                      className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {verifying ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        'Verify code'
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
