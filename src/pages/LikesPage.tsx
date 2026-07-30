import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartCrack, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState, ErrorState, SectionCard, SkeletonBlocks } from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate, formatNumber } from '../utils/dashboard';
import { getWorkspaceLikes, toggleStoryLike } from '../services/workspaceService';
import { resolveImageUrl } from '../lib/media';
import type { Blog } from '../types';

export default function LikesPage() {
  const [stories, setStories] = useState<Blog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (query = search) => {
    try {
      setLoading(true);
      setError(null);
      setStories(await getWorkspaceLikes(query));
    } catch {
      setError("We couldn't load your liked stories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const handleToggle = async (story: Blog) => {
    try {
      await toggleStoryLike(story._id, story.hasLiked);
      setStories((current) => current.filter((item) => item._id !== story._id));
      toast.success('Like removed');
    } catch {
      toast.error('Failed to update like');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Liked Stories</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Keep track of the stories you appreciated across Cartora.
        </p>
      </div>

      <SectionCard title="Appreciated Stories" subtitle="This list is powered by your real like history.">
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
            placeholder="Search liked stories..."
            className="h-11 w-full rounded-xl border border-[var(--dashboard-border)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-blue-400"
          />
        </form>

        {error ? <ErrorState title="Likes unavailable" description={error} onRetry={() => load()} /> : null}

        {loading ? (
          <SkeletonBlocks rows={4} />
        ) : stories.length ? (
          <div className="space-y-4">
            {stories.map((story) => (
              <div key={story._id} className="flex flex-col gap-4 rounded-[18px] border border-[var(--dashboard-border)] p-4 lg:flex-row lg:items-center">
                <img src={resolveImageUrl(story.coverImage)} alt={story.title} className="h-24 w-full rounded-[16px] object-cover lg:w-36" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-lg font-semibold text-[var(--dashboard-text-primary)]">{story.title}</p>
                  <p className="mt-2 text-sm text-[var(--dashboard-text-secondary)]">{story.author.name} • {formatDisplayDate(story.publishedAt || story.createdAt)}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-[var(--dashboard-text-secondary)]">
                    <span>{formatNumber(story.likes)} likes</span>
                    <span>{formatNumber(story.commentsCount || 0)} comments</span>
                    <span>{formatNumber(story.views || 0)} views</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link to={`/blogs/${story._id}`} className="inline-flex rounded-xl border border-[var(--dashboard-border)] px-4 py-2 text-sm font-semibold text-slate-700">
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggle(story)}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600"
                  >
                    <HeartCrack className="h-4 w-4" />
                    Unlike
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No liked stories yet" description="When you appreciate a story, it will appear here for quick access." />
        )}
      </SectionCard>
    </div>
  );
}
