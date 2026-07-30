import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, Filter, Pencil, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useConfirmDialog } from '../context/ConfirmDialogContext';
import { EmptyState, ErrorState, SectionCard, SkeletonBlocks } from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate, formatNumber } from '../utils/dashboard';
import { archiveStory, getWorkspaceStories } from '../services/workspaceService';
import { resolveImageUrl } from '../lib/media';
import type { Blog } from '../types';

const statusFilters = ['all', 'draft', 'published', 'archived'] as const;
const sortOptions = ['recent', 'oldest', 'views', 'likes', 'bookmarks'] as const;

export default function StoriesPage() {
  const [stories, setStories] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<(typeof statusFilters)[number]>('all');
  const [sort, setSort] = useState<(typeof sortOptions)[number]>('recent');
  const [search, setSearch] = useState('');
  const { confirm } = useConfirmDialog();

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getWorkspaceStories({
        status,
        sort,
        search,
      });
      setStories(result);
    } catch {
      setError("We couldn't load your stories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, sort]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    load();
  };

  const handleArchive = async (story: Blog) => {
    const confirmed = await confirm({
      title: 'Archive story',
      message: `Archive "${story.title}" from your active publishing list?`,
      confirmLabel: 'Archive story',
      tone: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await archiveStory(story._id);
      toast.success('Story archived successfully');
      await load();
    } catch {
      toast.error('Failed to archive story');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">My Stories</h1>
          <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
            Manage drafts, published stories, and archived content from one place.
          </p>
        </div>
        <Link
          to="/dashboard/write"
          className="inline-flex h-12 items-center justify-center rounded-xl bg-[var(--dashboard-primary)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]"
        >
          <FilePlus2 className="mr-2 h-4 w-4" />
          Write story
        </Link>
      </div>

      <SectionCard title="Story Library" subtitle="Filter your publishing pipeline and jump straight into edits.">
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(item)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  status === item ? 'bg-[var(--dashboard-primary)] text-white' : 'bg-[var(--dashboard-surface-muted)] text-[var(--dashboard-text-secondary)]'
                }`}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search stories..."
                className="h-11 rounded-xl border border-[var(--dashboard-border)] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-blue-400"
              />
            </form>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as (typeof sortOptions)[number])}
                className="h-11 rounded-xl border border-[var(--dashboard-border)] bg-white pl-10 pr-8 text-sm outline-none transition focus:border-blue-400"
              >
                {sortOptions.map((option) => (
                  <option key={option} value={option}>
                    Sort: {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error ? <ErrorState title="Stories unavailable" description={error} onRetry={load} /> : null}

        {loading ? (
          <SkeletonBlocks rows={5} />
        ) : stories.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[var(--dashboard-border)]">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.12em] text-[var(--dashboard-text-muted)]">
                  <th className="pb-3">Story</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Published</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Likes</th>
                  <th className="pb-3">Bookmarks</th>
                  <th className="pb-3">Comments</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dashboard-border)]">
                {stories.map((story) => (
                  <tr key={story._id}>
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <img src={resolveImageUrl(story.coverImage)} alt={story.title} className="h-14 w-16 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-semibold text-[var(--dashboard-text-primary)]">{story.title}</p>
                          <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">{story.category || 'Engineering'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="rounded-full bg-[var(--dashboard-surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-text-secondary)]">
                        {story.status || 'draft'}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-secondary)]">{formatDisplayDate(story.publishedAt || story.createdAt)}</td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{formatNumber(story.views || 0)}</td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{formatNumber(story.likes || 0)}</td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{formatNumber(story.bookmarks || 0)}</td>
                    <td className="py-4 text-sm text-[var(--dashboard-text-primary)]">{formatNumber(story.commentsCount || 0)}</td>
                    <td className="py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/edit/${story._id}`} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--dashboard-border)] text-slate-600 transition hover:border-blue-200 hover:text-blue-700">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleArchive(story)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--dashboard-border)] text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No stories found"
            description="Start writing or adjust your filters to see more content here."
            action={
              <Link
                to="/dashboard/write"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]"
              >
                Create a story
              </Link>
            }
          />
        )}
      </SectionCard>
    </div>
  );
}
