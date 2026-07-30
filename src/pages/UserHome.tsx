import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Eye, FileText, Heart, ImagePlus, MessageCircle, PenSquare, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DonutChart, MultiLineChart } from '../components/dashboard/DashboardCharts';
import {
  DashboardAvatar,
  EmptyState,
  ErrorState,
  MetricCard,
  QuickActionRow,
  SectionCard,
  SkeletonBlocks,
} from '../components/dashboard/DashboardPrimitives';
import { formatDisplayDate, formatNumber, formatRelativeDate } from '../utils/dashboard';
import { getWorkspaceDashboard, type WorkspaceDashboardData } from '../services/workspaceService';
import { resolveImageUrl } from '../lib/media';

const tones = {
  purple: { soft: 'var(--dashboard-purple-soft)', strong: 'var(--dashboard-purple)' },
  blue: { soft: 'var(--dashboard-primary-soft)', strong: 'var(--dashboard-primary)' },
  green: { soft: 'var(--dashboard-green-soft)', strong: 'var(--dashboard-green)' },
  orange: { soft: 'var(--dashboard-orange-soft)', strong: 'var(--dashboard-orange)' },
} as const;

function DateRangeChip() {
  return (
    <span className="inline-flex items-center rounded-xl border border-[var(--dashboard-border)] bg-[var(--dashboard-surface-muted)] px-3 py-2 text-sm text-[var(--dashboard-text-secondary)]">
      Last 30 days
    </span>
  );
}

export default function UserHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<WorkspaceDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      setData(await getWorkspaceDashboard());
    } catch {
      setError("We couldn't load your workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const segments = [
    { label: 'Views', value: data?.metrics.views || 0, color: '#1677ff' },
    { label: 'Likes', value: data?.metrics.likes || 0, color: '#12b76a' },
    { label: 'Comments', value: data?.metrics.comments || 0, color: '#8b5cf6' },
    { label: 'Bookmarks', value: data?.metrics.bookmarks || 0, color: '#f79009' },
  ].filter((segment) => segment.value > 0);

  return (
    <div className="space-y-6">
      <div className="pt-1">
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)] sm:text-[30px]">
          Dashboard
        </h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)] sm:text-[16px]">
          Welcome back, {firstName}! Here&apos;s what&apos;s happening with your content.
        </p>
      </div>

      {error ? <ErrorState title="Workspace unavailable" description={error} onRetry={load} /> : null}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[188px] animate-pulse rounded-[20px] border border-[var(--dashboard-border)] bg-white" />
            ))
          : [
              { label: 'Stories Published', value: data?.metrics.published, icon: FileText, tone: tones.purple, sparkline: data?.chartSeries.map((item) => item.views) || [] },
              { label: 'Total Likes', value: data?.metrics.likes, icon: Heart, tone: tones.blue, sparkline: data?.chartSeries.map((item) => item.likes) || [] },
              { label: 'Total Comments', value: data?.metrics.comments, icon: MessageCircle, tone: tones.green, sparkline: data?.chartSeries.map((item) => item.comments) || [] },
              { label: 'Total Bookmarks', value: data?.metrics.bookmarks, icon: Bookmark, tone: tones.orange, sparkline: data?.chartSeries.map((item) => item.bookmarks) || [] },
            ].map((card) => (
              <MetricCard
                key={card.label}
                label={card.label}
                value={card.value}
                change={null}
                icon={card.icon}
                iconTone={card.tone}
                sparkline={card.sparkline}
              />
            ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <SectionCard title="Your Overview" action={<DateRangeChip />} className="xl:col-span-7">
          {loading ? (
            <div className="h-[360px] animate-pulse rounded-[20px] bg-slate-100" />
          ) : data && data.chartSeries.length > 0 ? (
            <MultiLineChart
              data={data.chartSeries}
              series={[
                { key: 'views', label: 'Views', color: '#1677ff' },
                { key: 'likes', label: 'Likes', color: '#12b76a' },
                { key: 'comments', label: 'Comments', color: '#8b5cf6' },
              ]}
            />
          ) : (
            <EmptyState
              title="You haven&apos;t published any stories yet."
              description="Publish your first technical story to start building your analytics view."
              action={
                <Link
                  to="/dashboard/write"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[var(--dashboard-primary)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--dashboard-primary-hover)]"
                >
                  Write a story
                </Link>
              }
            />
          )}
        </SectionCard>

        <SectionCard
          title="Recent Stories"
          action={<Link to="/dashboard/stories" className="text-sm font-semibold text-[var(--dashboard-primary)]">View all</Link>}
          className="xl:col-span-5"
        >
          {loading ? (
            <SkeletonBlocks rows={4} />
          ) : data?.recentStories.length ? (
            <div className="space-y-4">
              {data.recentStories.map((story) => (
                <Link
                  key={story._id}
                  to={`/edit/${story._id}`}
                  className="flex items-center gap-4 rounded-[18px] py-1 transition hover:bg-[var(--dashboard-surface-muted)]"
                >
                  <img src={resolveImageUrl(story.coverImage)} alt={story.title} className="h-16 w-20 rounded-[14px] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-[var(--dashboard-text-primary)]">{story.title}</p>
                    <p className="mt-1 text-sm text-[var(--dashboard-text-secondary)]">
                      {formatDisplayDate(story.publishedAt || story.createdAt)} | {story.readTime} min read
                    </p>
                  </div>
                  <div className="hidden items-center gap-5 text-sm text-[var(--dashboard-text-secondary)] sm:flex">
                    <span className="flex items-center gap-1.5"><Eye className="h-4 w-4" />{formatNumber(story.views || 0)}</span>
                    <span className="flex items-center gap-1.5"><Heart className="h-4 w-4" />{formatNumber(story.likes || 0)}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No stories yet" description="Once you publish, your latest stories will appear here for quick access." />
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <SectionCard
          title="Recent Comments"
          action={<Link to="/dashboard/comments" className="text-sm font-semibold text-[var(--dashboard-primary)]">View all</Link>}
          className="xl:col-span-4"
        >
          {loading ? (
            <SkeletonBlocks rows={3} />
          ) : data?.recentComments.length ? (
            <div className="space-y-4">
              {data.recentComments.map((comment) => (
                <div key={comment._id} className="flex gap-3 rounded-[18px] p-1">
                  <DashboardAvatar name={comment.author.name} src={comment.author.avatar} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-[var(--dashboard-text-primary)]">
                        {comment.author.name}{' '}
                        <span className="font-normal text-[var(--dashboard-text-secondary)]">on {comment.blogTitle}</span>
                      </p>
                      <span className="shrink-0 text-xs text-[var(--dashboard-text-muted)]">{formatRelativeDate(comment.createdAt)}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--dashboard-text-secondary)]">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No comments yet." description="As readers engage with your stories, their latest replies will show up here." />
          )}
        </SectionCard>

        <SectionCard title="Story Insights" action={<DateRangeChip />} className="xl:col-span-4">
          {loading ? (
            <div className="h-[280px] animate-pulse rounded-[20px] bg-slate-100" />
          ) : segments.length ? (
            <DonutChart segments={segments} centerLabel="Views" centerValue={formatNumber(data?.metrics.views || 0)} />
          ) : (
            <EmptyState title="No analytics yet" description="Publish a story to unlock engagement insights." />
          )}
        </SectionCard>

        <SectionCard title="Quick Actions" className="xl:col-span-4">
          <div className="space-y-3">
            <QuickActionRow icon={PenSquare} tone={tones.blue} title="Write a New Story" subtitle="Create and share your ideas" onClick={() => navigate('/dashboard/write')} />
            <QuickActionRow icon={ImagePlus} tone={tones.green} title="Open Bookmarks" subtitle="Review saved stories" onClick={() => navigate('/dashboard/bookmarks')} />
            <QuickActionRow icon={Heart} tone={tones.purple} title="Liked Stories" subtitle="See stories you appreciated" onClick={() => navigate('/dashboard/likes')} />
            <QuickActionRow icon={UserCircle2} tone={tones.orange} title="View Profile" subtitle="Update your public author presence" onClick={() => navigate('/dashboard/profile')} />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
