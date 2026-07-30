import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorState, SectionCard } from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate } from '../utils/dashboard';
import { getWorkspaceSecurity } from '../services/workspaceService';
import type { UserSecuritySummary } from '../types';
import { calculateStrength, getStrengthColor, getStrengthText } from '../utils/passwordStrength';

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function SecurityPage() {
  const { updateUser } = useAuth();
  const [security, setSecurity] = useState<UserSecuritySummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, checks: [] as string[] });
  const { register, handleSubmit, reset } = useForm<PasswordForm>();

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getWorkspaceSecurity();
      setSecurity(result);
      updateUser({
        mfaEnabled: result.mfaEnabled,
        isEmailVerified: result.isEmailVerified,
        lastLoginAt: result.lastLoginAt,
        lastSeenAt: result.lastSeenAt,
        accountLocked: result.accountLocked,
      });
    } catch {
      setError("We couldn't load your security settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (values: PasswordForm) => {
    if (values.newPassword !== values.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setSaving(true);
      await api.post('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password updated successfully');
      reset();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Security</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Protect your Cartora account with stronger credentials and MFA coverage.
        </p>
      </div>

      {error ? <ErrorState title="Security unavailable" description={error} onRetry={load} /> : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <SectionCard title="Protection Overview" subtitle="Current verification, login, and lock state for your account." className="xl:col-span-5">
          {loading ? (
            <div className="h-64 animate-pulse rounded-[20px] bg-slate-100" />
          ) : security ? (
            <div className="space-y-4">
              {[
                ['Email verification', security.isEmailVerified ? 'Verified' : 'Pending'],
                ['MFA status', security.mfaEnabled ? 'Enabled' : 'Not enabled'],
                ['Last login', formatDisplayDate(security.lastLoginAt)],
                ['Last seen', formatDisplayDate(security.lastSeenAt)],
                ['Lock state', security.accountLocked ? 'Locked' : 'Active'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <span className="text-sm text-[var(--dashboard-text-secondary)]">{label}</span>
                  <span className="text-sm font-semibold text-[var(--dashboard-text-primary)]">{value}</span>
                </div>
              ))}

              <div className="rounded-[18px] border border-[var(--dashboard-border)] bg-white p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-[var(--dashboard-primary)]" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--dashboard-text-primary)]">
                      {security.mfaEnabled ? 'Authenticator active' : 'Set up your authenticator'}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[var(--dashboard-text-secondary)]">
                      {security.mfaEnabled
                        ? 'Your login flow is protected with a second factor.'
                        : 'Enable MFA to protect your publishing workspace and account access.'}
                    </p>
                    <Link to="/setup-mfa" className="mt-3 inline-flex text-sm font-semibold text-[var(--dashboard-primary)]">
                      {security.mfaEnabled ? 'Reconfigure MFA' : 'Set up MFA'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState title="No security data" description="We couldn’t find any account protection data yet." />
          )}
        </SectionCard>

        <SectionCard title="Change Password" subtitle="Rotate credentials and keep your account secure." className="xl:col-span-7">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {[
              ['currentPassword', 'Current password'],
              ['newPassword', 'New password'],
              ['confirmPassword', 'Confirm password'],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
                <input
                  {...register(field as keyof PasswordForm, {
                    required: `${label} is required`,
                    onChange:
                      field === 'newPassword'
                        ? (event) => setPasswordStrength(calculateStrength(event.target.value))
                        : undefined,
                  })}
                  type="password"
                  className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
                />
              </div>
            ))}

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-600">Password strength</span>
                <span className={`font-semibold ${getStrengthColor(passwordStrength.score).replace('bg-', 'text-')}`}>
                  {getStrengthText(passwordStrength.score)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full ${getStrengthColor(passwordStrength.score)} transition-all`} style={{ width: `${passwordStrength.score}%` }} />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-12 items-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <KeyRound className="mr-2 h-4 w-4" />
                {saving ? 'Updating...' : 'Update password'}
              </button>
              <Link to="/setup-mfa" className="inline-flex h-12 items-center rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-700">
                <LockKeyhole className="mr-2 h-4 w-4" />
                Manage MFA
              </Link>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  );
}
