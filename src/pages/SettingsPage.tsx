import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Save, Upload } from 'lucide-react';
import { EmptyState, ErrorState, SectionCard } from '../components/dashboard/DashboardPrimitives';
import { exportWorkspaceProfile, getWorkspaceSettings, importWorkspaceProfile, updateWorkspaceSettings } from '../services/workspaceService';
import type { UserPreferences } from '../types';

const defaultPreferences: UserPreferences = {
  editor: {
    compactMode: false,
    autoSave: true,
    defaultStoryStatus: 'draft',
  },
  notifications: {
    emailComments: true,
    emailLikes: true,
    productUpdates: true,
  },
  privacy: {
    showEmail: false,
    showLocation: true,
    profileVisibility: 'public',
  },
};

export default function SettingsPage() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      setPreferences(await getWorkspaceSettings());
    } catch {
      setError("We couldn't load your settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateLocal = (path: string, value: boolean | string) => {
    setPreferences((current) => {
      const base = current || defaultPreferences;
      const clone = structuredClone(base) as UserPreferences;
      const keys = path.split('.');
      let cursor: Record<string, unknown> = clone as unknown as Record<string, unknown>;

      for (let index = 0; index < keys.length - 1; index += 1) {
        cursor = cursor[keys[index]] as Record<string, unknown>;
      }

      cursor[keys[keys.length - 1]] = value;
      return clone;
    });
  };

  const handleSave = async () => {
    if (!preferences) {
      return;
    }

    try {
      setSaving(true);
      const nextPreferences = await updateWorkspaceSettings(preferences);
      setPreferences(nextPreferences);
      toast.success('Settings updated successfully');
    } catch {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const payload = await exportWorkspaceProfile();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cartora-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Export downloaded');
    } catch {
      toast.error('Failed to export account data');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      setImporting(true);
      const payload = JSON.parse(await file.text());
      await importWorkspaceProfile(payload.data || payload);
      await load();
      toast.success('Imported account preferences');
    } catch {
      toast.error('Failed to import account data');
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Settings</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Control your editor defaults, notification preferences, and public visibility.
        </p>
      </div>

      {error ? <ErrorState title="Settings unavailable" description={error} onRetry={load} /> : null}

      {loading ? (
        <div className="grid gap-6 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-[20px] bg-white" />)}
        </div>
      ) : preferences ? (
        <>
          <div className="grid gap-6 xl:grid-cols-3">
            <SectionCard title="Editor Preferences" subtitle="Choose how your writing workspace behaves by default.">
              <div className="space-y-4">
                <label className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">Compact editor mode</span>
                  <input type="checkbox" checked={preferences.editor.compactMode} onChange={(event) => updateLocal('editor.compactMode', event.target.checked)} />
                </label>
                <label className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">Enable autosave</span>
                  <input type="checkbox" checked={preferences.editor.autoSave} onChange={(event) => updateLocal('editor.autoSave', event.target.checked)} />
                </label>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Default story status</label>
                  <select
                    value={preferences.editor.defaultStoryStatus}
                    onChange={(event) => updateLocal('editor.defaultStoryStatus', event.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Notifications" subtitle="Pick the product updates that matter most to you.">
              <div className="space-y-4">
                {[
                  ['notifications.emailComments', 'Email me about new comments', preferences.notifications.emailComments],
                  ['notifications.emailLikes', 'Email me about likes', preferences.notifications.emailLikes],
                  ['notifications.productUpdates', 'Receive product updates', preferences.notifications.productUpdates],
                ].map(([path, label, checked]) => (
                  <label key={path} className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                    <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">{label}</span>
                    <input type="checkbox" checked={Boolean(checked)} onChange={(event) => updateLocal(path as string, event.target.checked)} />
                  </label>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Privacy" subtitle="Control what visitors can see on your public Cartora profile.">
              <div className="space-y-4">
                <label className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">Show email publicly</span>
                  <input type="checkbox" checked={preferences.privacy.showEmail} onChange={(event) => updateLocal('privacy.showEmail', event.target.checked)} />
                </label>
                <label className="flex items-center justify-between rounded-2xl bg-[var(--dashboard-surface-muted)] px-4 py-4">
                  <span className="text-sm font-medium text-[var(--dashboard-text-primary)]">Show location publicly</span>
                  <input type="checkbox" checked={preferences.privacy.showLocation} onChange={(event) => updateLocal('privacy.showLocation', event.target.checked)} />
                </label>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--dashboard-text-primary)]">Profile visibility</label>
                  <select
                    value={preferences.privacy.profileVisibility}
                    onChange={(event) => updateLocal('privacy.profileVisibility', event.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </div>
            </SectionCard>
          </div>

          <SectionCard title="Data Portability" subtitle="Export or import your account profile and preferences in a privacy-friendly JSON format.">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-12 items-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-[var(--dashboard-text-primary)] transition hover:border-blue-300 hover:text-blue-700"
              >
                <Download className="mr-2 h-4 w-4" />
                Export account data
              </button>
              <label className="inline-flex h-12 cursor-pointer items-center rounded-2xl bg-[var(--dashboard-primary)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]">
                <Upload className="mr-2 h-4 w-4" />
                {importing ? 'Importing...' : 'Import account data'}
                <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
              </label>
            </div>
          </SectionCard>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex h-12 items-center rounded-2xl bg-[var(--dashboard-primary)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]"
            >
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save settings'}
            </button>
          </div>
        </>
      ) : (
        <EmptyState title="No settings found" description="Your account preferences will appear here once they are available." />
      )}
    </div>
  );
}
