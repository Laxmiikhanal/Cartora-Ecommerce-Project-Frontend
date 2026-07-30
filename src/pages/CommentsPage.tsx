import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareMore, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useConfirmDialog } from '../context/ConfirmDialogContext';
import { DashboardAvatar, EmptyState, ErrorState, SectionCard, SkeletonBlocks } from '../components/dashboard/DashboardPrimitives';
import { formatRelativeDate } from '../utils/dashboard';
import { deleteComment, getWorkspaceComments } from '../services/workspaceService';
import type { WorkspaceComment } from '../types';

export default function CommentsPage() {
  const [view, setView] = useState<'received' | 'authored'>('received');
  const [comments, setComments] = useState<WorkspaceComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { confirm } = useConfirmDialog();

  const load = async (nextView = view) => {
    try {
      setLoading(true);
      setError(null);
      setComments(await getWorkspaceComments(nextView));
    } catch {
      setError("We couldn't load your comments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(view);
  }, [view]);

  const handleDelete = async (comment: WorkspaceComment) => {
    const confirmed = await confirm({
      title: 'Delete comment',
      message: 'Remove this comment from the conversation?',
      confirmLabel: 'Delete comment',
      tone: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteComment(comment.blog, comment._id);
      setComments((current) => current.filter((item) => item._id !== comment._id));
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Comments</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Review engagement on your stories and keep track of comments you’ve written.
        </p>
      </div>

      <SectionCard title="Comment Inbox" subtitle="Switch between comments on your stories and comments you authored.">
        <div className="mb-5 flex gap-2">
          {[
            { key: 'received', label: 'Received' },
            { key: 'authored', label: 'Authored' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setView(item.key as 'received' | 'authored')}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                view === item.key ? 'bg-[var(--dashboard-primary)] text-white' : 'bg-[var(--dashboard-surface-muted)] text-[var(--dashboard-text-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error ? <ErrorState title="Comments unavailable" description={error} onRetry={() => load(view)} /> : null}

        {loading ? (
          <SkeletonBlocks rows={4} />
        ) : comments.length ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment._id} className="rounded-[18px] border border-[var(--dashboard-border)] p-4">
                <div className="flex items-start gap-3">
                  <DashboardAvatar name={comment.author.name} src={comment.author.avatar} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold text-[var(--dashboard-text-primary)]">
                          {comment.author.name}
                          <span className="ml-2 font-normal text-[var(--dashboard-text-secondary)]">
                            on {comment.blogTitle}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[var(--dashboard-text-muted)]">{formatRelativeDate(comment.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Link to={`/blogs/${comment.blog}#comments`} className="text-sm font-semibold text-[var(--dashboard-primary)]">
                          Open thread
                        </Link>
                        {comment.canDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(comment)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--dashboard-border)] text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--dashboard-text-secondary)]">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No comments here yet"
            description={view === 'received' ? 'As readers respond to your stories, they will show up here.' : 'When you join conversations across Cartora, your authored comments will show up here.'}
            action={<MessageSquareMore className="mx-auto h-8 w-8 text-[var(--dashboard-primary)]" />}
          />
        )}
      </SectionCard>
    </div>
  );
}
