import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Eye, EyeOff, Globe, Loader2, Lock, MapPin, UserCircle2 } from 'lucide-react';
import type { AxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { calculateStrength, getStrengthColor, getStrengthText } from '../utils/passwordStrength';
import { exportWorkspaceProfile, importWorkspaceProfile } from '../services/workspaceService';

interface ProfileForm {
  name: string;
  avatar: FileList;
  bio: string;
  location: string;
  website: string;
  twitter: string;
  github: string;
  linkedin: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ApiMessage {
  message?: string;
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, checks: [] as string[] });
  const [importing, setImporting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      location: user?.location || '',
      website: user?.website || '',
      twitter: user?.socialLinks?.twitter || '',
      github: user?.socialLinks?.github || '',
      linkedin: user?.socialLinks?.linkedin || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: submitPassword,
    watch,
    reset,
    formState: { errors: passwordErrors },
  } = useForm<PasswordForm>();

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: ProfileForm) => {
    try {
      setIsSubmitting(true);
      let avatarUrl = user?.avatar;

      if (data.avatar?.length > 0) {
        const formData = new FormData();
        formData.append('image', data.avatar[0]);
        const response = await api.post('/upload', formData);
        avatarUrl = response.data.url;
      }

      const profileData = {
        name: data.name,
        avatar: avatarUrl,
        bio: data.bio,
        location: data.location,
        website: data.website,
        socialLinks: {
          twitter: data.twitter,
          github: data.github,
          linkedin: data.linkedin,
        },
      };

      const { data: response } = await api.put('/users/me/profile', profileData);
      updateUser(response.user);
      toast.success('Profile updated successfully');
    } catch (error) {
      const axiosError = error as AxiosError<ApiMessage>;
      toast.error(axiosError.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setIsChangingPassword(true);
      await api.post('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully');
      reset();
    } catch (error) {
      const axiosError = error as AxiosError<ApiMessage>;
      toast.error(axiosError.response?.data?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleExport = async () => {
    try {
      const payload = await exportWorkspaceProfile();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cartora-profile-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Profile export prepared');
    } catch (error) {
      const axiosError = error as AxiosError<ApiMessage>;
      toast.error(axiosError.response?.data?.message || 'Failed to export profile data');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      setImporting(true);
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const response = await importWorkspaceProfile(parsed.data || parsed);
      updateUser(response.user);
      toast.success('Profile data imported successfully');
    } catch (error) {
      const axiosError = error as AxiosError<ApiMessage>;
      toast.error(axiosError.response?.data?.message || 'Import failed. Use a valid Cartora export file.');
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  return (
    <main className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col items-start gap-5">
          <div className="relative">
            <img
              src={avatarPreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}`}
              alt={user?.name}
              className="h-28 w-28 rounded-full object-cover"
            />
            <label
              htmlFor="avatar-upload"
              className="absolute bottom-0 right-0 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg"
            >
              <Camera className="h-4 w-4" />
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              {...register('avatar')}
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{user?.name}</h1>
            <p className="mt-2 text-sm text-slate-500">{user?.email}</p>
          </div>

          <div className="grid w-full gap-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Location</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-700">
                <MapPin className="h-4 w-4 text-blue-600" />
                {user?.location || 'Add your location'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Website</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-700">
                <Globe className="h-4 w-4 text-blue-600" />
                {user?.website || 'Add your website'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Bio</p>
              <p className="mt-2 text-sm leading-7 text-slate-700">
                {user?.bio || 'Introduce yourself, your expertise, and the kinds of stories you want to publish.'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Privacy portability</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex h-11 items-center rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Export data
                </button>
                <label className="inline-flex h-11 cursor-pointer items-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700">
                  {importing ? 'Importing...' : 'Import data'}
                  <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <UserCircle2 className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Profile settings</h2>
              <p className="text-sm text-slate-500">Keep your public Cartora presence polished and current.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
              <input
                {...register('name', { required: 'Name is required' })}
                className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
              />
              {errors.name ? <p className="mt-1 text-sm text-red-600">{errors.name.message}</p> : null}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Bio</label>
              <textarea
                {...register('bio')}
                rows={4}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-400"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Location</label>
                <input
                  {...register('location')}
                  className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Website</label>
                <input
                  {...register('website')}
                  className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <input {...register('twitter')} placeholder="Twitter" className="h-12 rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
              <input {...register('github')} placeholder="GitHub" className="h-12 rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
              <input {...register('linkedin')} placeholder="LinkedIn" className="h-12 rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 items-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save profile
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <Lock className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Security</h2>
              <p className="text-sm text-slate-500">Rotate credentials and keep your author account protected.</p>
            </div>
          </div>

          <form onSubmit={submitPassword(onPasswordSubmit)} className="mt-8 space-y-5">
            {[
              ['currentPassword', 'Current password', showCurrentPassword, setShowCurrentPassword],
              ['newPassword', 'New password', showNewPassword, setShowNewPassword],
              ['confirmPassword', 'Confirm password', showConfirmPassword, setShowConfirmPassword],
            ].map(([field, label, visible, setVisible]) => (
              <div key={field}>
                <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
                <div className="relative">
                  <input
                    {...registerPassword(field as keyof PasswordForm, {
                      required: `${label} is required`,
                      onChange:
                        field === 'newPassword'
                          ? (event) => setPasswordStrength(calculateStrength(event.target.value))
                          : undefined,
                    })}
                    type={visible ? 'text' : 'password'}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 pr-12 outline-none transition focus:border-blue-400"
                  />
                  <button
                    type="button"
                    onClick={() => (setVisible as React.Dispatch<React.SetStateAction<boolean>>)((current) => !current)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                  >
                    {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordErrors[field as keyof PasswordForm] ? (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors[field as keyof PasswordForm]?.message as string}</p>
                ) : null}
              </div>
            ))}

            {watch('newPassword') ? (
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
            ) : null}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="inline-flex h-12 items-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {isChangingPassword ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Update password
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
