import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthContext';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import AlertBanner from '../ui/AlertBanner';
import CaptchaField from './CaptchaField';

interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
  captchaToken: string;
  captchaAnswer: string;
}

interface LoginFormProps {
  active: boolean;
  compact?: boolean;
  onSwitchMode: () => void;
}

export default function LoginForm({ active, compact = false, onSwitchMode }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm<LoginFormValues>({
    defaultValues: { remember: true },
  });
  const { login, resendVerification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'error' | 'info' | 'success'; message: string } | null>(
    null
  );
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resending, setResending] = useState(false);
  const password = watch('password', '');

  useEffect(() => {
    if (active) {
      headingRef.current?.focus();
    }
  }, [active]);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const redirect = query.get('redirect');
    const email = query.get('email') || (location.state as { email?: string } | null)?.email;
    const registrationSuccess = (location.state as { registrationSuccess?: boolean } | null)?.registrationSuccess;

    if (redirect) {
      localStorage.setItem('redirectPath', redirect);
    }

    if (email) {
      setValue('email', email);
      setVerificationEmail(email);
    }

    if (registrationSuccess) {
      setAlert({
        type: 'success',
        message: 'Account created. Check your email to verify your account.',
      });
    }
  }, [location.search, location.state, setValue]);

  const onSubmit = async (data: LoginFormValues) => {
    setSubmitting(true);
    setAlert(null);

    try {
      const redirectPath = localStorage.getItem('redirectPath') || '/dashboard';
      const response = await login(data.email, data.password, {
        captchaToken: data.captchaToken,
        captchaAnswer: data.captchaAnswer,
      });

      if (response.requiresMfa) {
        navigate(`/verify-2fa${location.search}`, {
          state: { email: data.email, password: data.password },
        });
        return;
      }

      if (response.setupMfa) {
        navigate('/setup-mfa');
        return;
      }

      if (response.token) {
        navigate(redirectPath);
        localStorage.removeItem('redirectPath');
      }
    } catch (error) {
      const axiosError = error as AxiosError<{
        message?: string;
        emailVerificationRequired?: boolean;
        temporaryLock?: boolean;
        permanentLock?: boolean;
      }>;

      const response = axiosError.response?.data;
      const message = response?.message || 'Unable to sign in. Check your email and password.';
      setAlert({ type: 'error', message });

      if (response?.emailVerificationRequired) {
        setVerificationEmail(data.email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verificationEmail) return;
    setResending(true);

    try {
      await resendVerification(verificationEmail);
      setAlert({ type: 'success', message: 'Verification email sent. Please check your inbox.' });
    } finally {
      setResending(false);
    }
  };

  return (
    <div
      aria-hidden={!active}
      className={`transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        active ? 'opacity-100 translate-x-0' : 'pointer-events-none opacity-0 translate-x-4'
      }`}
      {...(!active ? ({ inert: '' } as Record<string, string>) : {})}
    >
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold tracking-tight text-slate-950 outline-none">
        Welcome back
      </h1>
      <p className="mt-2 text-sm text-slate-500">Sign in to continue</p>

      {alert ? (
        <AlertBanner
          tone={alert.type === 'success' ? 'success' : 'warning'}
          className="mt-5"
          message={alert.message}
          action={
            verificationEmail && alert.type === 'error' ? (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="font-semibold text-blue-600 transition hover:text-blue-700 disabled:opacity-60"
              >
                {resending ? 'Sending verification...' : 'Resend verification email'}
              </button>
            ) : undefined
          }
        />
      ) : null}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <AuthInput
          label="Email"
          icon={Mail}
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'Please enter a valid email address.',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Please enter a valid email address.',
            },
          })}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required.',
          })}
        />

        <CaptchaField
          active={active}
          error={errors.captchaAnswer?.message}
          onChange={({ captchaToken, captchaAnswer }) => {
            setValue('captchaToken', captchaToken, { shouldValidate: true });
            setValue('captchaAnswer', captchaAnswer, { shouldValidate: true });
          }}
        />

        <div className="flex items-center justify-between gap-4">
          <label className="inline-flex items-center gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              {...register('remember')}
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-semibold text-blue-600 transition hover:text-blue-700">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting || !password}
          className={`inline-flex h-[52px] w-full items-center justify-center rounded-xl text-sm font-semibold text-white transition focus:outline-none focus:ring-4 focus:ring-blue-100 ${
            submitting || !password
              ? 'cursor-not-allowed bg-slate-300'
              : 'bg-blue-600 hover:-translate-y-0.5 hover:bg-blue-500'
          }`}
        >
          {submitting ? 'Signing in...' : 'Login'}
        </button>

        <input
          type="hidden"
          {...register('captchaToken', {
            required: 'CAPTCHA challenge is required.',
          })}
        />
        <input
          type="hidden"
          {...register('captchaAnswer', {
            required: 'Please solve the verification challenge.',
          })}
        />
      </form>

      {compact ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{' '}
          <button type="button" onClick={onSwitchMode} className="font-semibold text-blue-600 transition hover:text-blue-700">
            Sign up
          </button>
        </p>
      ) : null}
    </div>
  );
}
