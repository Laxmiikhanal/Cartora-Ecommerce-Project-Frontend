import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthContext';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import AlertBanner from '../ui/AlertBanner';
import CaptchaField from './CaptchaField';

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
  captchaToken: string;
  captchaAnswer: string;
}

interface RegisterFormProps {
  active: boolean;
  compact?: boolean;
  onSwitchMode: () => void;
}

export default function RegisterForm({
  active,
  compact = false,
  onSwitchMode,
}: RegisterFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, touchedFields },
  } = useForm<RegisterFormValues>({
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<string | null>(null);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const password = watch('password', '');

  useEffect(() => {
    if (active) {
      headingRef.current?.focus();
    }
  }, [active]);

  const onSubmit = async (data: RegisterFormValues) => {
    setSubmitting(true);
    setAlert(null);

    try {
      await registerUser(data.name, data.email, data.password, {
        captchaToken: data.captchaToken,
        captchaAnswer: data.captchaAnswer,
      });
      navigate(`/login${location.search}${location.search ? '&' : '?'}email=${encodeURIComponent(data.email)}`, {
        state: { registrationSuccess: true, email: data.email },
      });
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setAlert(axiosError.response?.data?.message || 'Unable to create your account right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      aria-hidden={!active}
      className={`transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        active ? 'opacity-100 translate-x-0' : 'pointer-events-none opacity-0 -translate-x-4'
      }`}
      {...(!active ? ({ inert: '' } as Record<string, string>) : {})}
    >
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold tracking-tight text-slate-950 outline-none">
        Create account
      </h1>
      <p className="mt-2 text-sm text-slate-500">Start sharing your developer stories</p>

      {alert ? (
        <AlertBanner tone="warning" className="mt-5" message={alert} />
      ) : null}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <AuthInput
          label="Full name"
          icon={UserRound}
          type="text"
          placeholder="Enter your full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name', {
            required: 'Full name is required.',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters.',
            },
          })}
        />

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

        <div onFocus={() => setPasswordFocused(true)} onBlur={() => setPasswordFocused(false)}>
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required.',
              validate: {
                length: (value) => value.length >= 8 || 'Password must be at least 8 characters.',
                uppercase: (value) => /[A-Z]/.test(value) || 'Password must contain an uppercase letter.',
                lowercase: (value) => /[a-z]/.test(value) || 'Password must contain a lowercase letter.',
                number: (value) => /\d/.test(value) || 'Password must contain a number.',
                special: (value) =>
                  /[!@#$%^&*(),.?":{}|<>]/.test(value) || 'Password must contain a special character.',
              },
            })}
          />
          <PasswordStrength
            password={password}
            showRequirements={passwordFocused || Boolean(errors.password) || Boolean(touchedFields.password)}
          />
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password.',
            validate: (value) => value === watch('password') || 'Passwords do not match.',
          })}
        />

        <div>
          <label className="inline-flex items-start gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              {...register('terms', {
                required: 'You must agree to the Terms of Service and Privacy Policy.',
              })}
            />
            <span>
              I agree to the{' '}
              <Link to="/about" className="font-semibold text-blue-600 hover:text-blue-700">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/about" className="font-semibold text-blue-600 hover:text-blue-700">
                Privacy Policy
              </Link>
            </span>
          </label>
          {errors.terms ? <p className="mt-2 text-sm text-rose-600">{errors.terms.message}</p> : null}
        </div>

        <CaptchaField
          active={active}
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
            submitting
              ? 'cursor-not-allowed bg-slate-300'
              : 'bg-blue-600 hover:-translate-y-0.5 hover:bg-blue-500'
          }`}
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>

        <input type="hidden" {...register('captchaToken', { required: 'CAPTCHA challenge is required.' })} />
        <input type="hidden" {...register('captchaAnswer', { required: 'Please solve the verification challenge.' })} />
      </form>

      {compact ? (
        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchMode} className="font-semibold text-blue-600 transition hover:text-blue-700">
            Sign in
          </button>
        </p>
      ) : null}
    </div>
  );
}
