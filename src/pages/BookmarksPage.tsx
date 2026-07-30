import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkX, ExternalLink, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState, ErrorState, SectionCard, SkeletonBlocks } from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate, formatNumber } from '../utils/dashboard';
import { getWorkspaceBookmarks, toggleStoryBookmark } from '../services/workspaceService';
import { resolveImageUrl } from '../lib/media';
import type { Blog } from '../types';

export default function BookmarksPage() {
  const [stories, setStories] = useState<Blog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (query = search) => {
    try {
      setLoading(true);
      setError(null);
      setStories(await getWorkspaceBookmarks(query));
    } catch {
      setError("We couldn't load your bookmarks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const handleToggle = async (story: Blog) => {
    try {
      await toggleStoryBookmark(story._id, story.hasBookmarked);
      setStories((current) => current.filter((item) => item._id !== story._id));
      toast.success('Bookmark removed');
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Bookmarks</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Revisit saved stories and keep your reading queue organized.
        </p>
      </div>

      <SectionCard title="Saved Stories" subtitle="Your real bookmark collection is synced across the workspace.">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
          className="relative mb-5 max-w-md"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search saved stories..."
            className="h-11 w-full rounded-xl border border-[var(--dashboard-border)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-blue-400"
          />
        </form>

        {error ? <ErrorState title="Bookmarks unavailable" description={error} onRetry={() => load()} /> : null}

        {loading ? (
          <SkeletonBlocks rows={4} />
        ) : stories.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {stories.map((story) => (
              <div key={story._id} className="rounded-[18px] border border-[var(--dashboard-border)] p-4">
                <div className="flex gap-4">
                  <img src={resolveImageUrl(story.coverImage)} alt={story.title} className="h-24 w-28 rounded-[16px] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-lg font-semibold text-[var(--dashboard-text-primary)]">{story.title}</p>
                    <p className="mt-2 text-sm text-[var(--dashboard-text-secondary)]">{story.author.name} • {formatDisplayDate(story.publishedAt || story.createdAt)}</p>
                    <div className="mt-3 flex gap-4 text-sm text-[var(--dashboard-text-secondary)]">
                      <span>{formatNumber(story.likes)} likes</span>
                      <span>{formatNumber(story.bookmarks || 0)} bookmarks</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Link to={`/blogs/${story._id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-primary)]">
                    Open story
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggle(story)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--dashboard-border)] px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
                  >
                    <BookmarkX className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No bookmarks yet"
            description="Save stories while reading and they’ll show up here."
            action={<Link to="/explore" className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white">Explore stories</Link>}
          />
        )}
      </SectionCard>
    </div>
  );
}
