import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/ui/AlertBanner';
import CaptchaField from '../components/auth/CaptchaField';

interface ForgotPasswordForm {
  email: string;
  captchaToken: string;
  captchaAnswer: string;
}

export default function ForgotPassword() {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ForgotPasswordForm>();
  const { forgotPassword, user, loading } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
      return;
    }
  }, [user, loading, navigate]);

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      setSubmitting(true);
      setAlert(null);
      await forgotPassword(data.email, {
        captchaToken: data.captchaToken,
        captchaAnswer: data.captchaAnswer,
      });
      setAlert({ tone: 'success', message: 'Reset instructions have been sent if the account exists and is eligible.' });
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setAlert({ tone: 'error', message: axiosError.response?.data?.message || 'We could not start the reset flow.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.10),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(127,86,217,0.08),transparent_35%),#f5f7fb] px-5 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[560px] items-center justify-center">
        <div className="w-full rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.10)] sm:p-10">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Reset password</h1>
            <p className="mt-2 text-sm text-slate-500">
              Enter your email and complete the verification challenge to receive a secure reset link.
            </p>
          </div>

          {alert ? <AlertBanner tone={alert.tone} className="mt-5" message={alert.message} /> : null}

          <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                className="h-[52px] w-full rounded-xl border border-slate-200 px-4 outline-none transition focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(22,119,255,0.12)]"
                placeholder="you@example.com"
              />
              {errors.email ? <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p> : null}
            </div>

            <CaptchaField
              error={errors.captchaAnswer?.message}
              onChange={({ captchaToken, captchaAnswer }) => {
                setValue('captchaToken', captchaToken, { shouldValidate: true });
                setValue('captchaAnswer', captchaAnswer, { shouldValidate: true });
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex h-[52px] w-full items-center justify-center rounded-xl text-sm font-semibold text-white transition focus:outline-none focus:ring-4 focus:ring-blue-100 ${
                submitting ? 'cursor-not-allowed bg-slate-300' : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              {submitting ? 'Sending reset link...' : 'Send reset link'}
            </button>

            <input type="hidden" {...register('captchaToken', { required: 'CAPTCHA challenge is required.' })} />
            <input type="hidden" {...register('captchaAnswer', { required: 'Please solve the verification challenge.' })} />

            <div className="text-center">
              <Link to="/login" className="text-sm font-semibold text-blue-600 transition hover:text-blue-700">
                Back to sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
