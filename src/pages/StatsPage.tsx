import React, { useEffect, useState } from 'react';
import { BarTrendChart, MultiLineChart } from '../components/dashboard/DashboardCharts';
import { EmptyState, ErrorState, MetricCard, SectionCard } from '../components/dashboard/DashboardPrimitives';
import { formatNumber } from '../utils/dashboard';
import { getWorkspaceStats, type WorkspaceStatsResponse } from '../services/workspaceService';
import { BarChart3, Bookmark, Eye, Heart, MessageCircle } from 'lucide-react';

const tones = {
  purple: { soft: 'var(--dashboard-purple-soft)', strong: 'var(--dashboard-purple)' },
  blue: { soft: 'var(--dashboard-primary-soft)', strong: 'var(--dashboard-primary)' },
  green: { soft: 'var(--dashboard-green-soft)', strong: 'var(--dashboard-green)' },
  orange: { soft: 'var(--dashboard-orange-soft)', strong: 'var(--dashboard-orange)' },
} as const;

export default function StatsPage() {
  const [data, setData] = useState<WorkspaceStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      setData(await getWorkspaceStats());
    } catch {
      setError("We couldn't load your stats.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[var(--dashboard-text-primary)]">Stats</h1>
        <p className="mt-2 text-[15px] text-[var(--dashboard-text-secondary)]">
          Track the performance of your stories across views, likes, comments, and bookmarks.
        </p>
      </div>

      {error ? <ErrorState title="Stats unavailable" description={error} onRetry={load} /> : null}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Views', value: data?.metrics.views, icon: Eye, tone: tones.blue, sparkline: data?.chartSeries.map((item) => item.views) || [] },
          { label: 'Likes', value: data?.metrics.likes, icon: Heart, tone: tones.green, sparkline: data?.chartSeries.map((item) => item.likes) || [] },
          { label: 'Comments', value: data?.metrics.comments, icon: MessageCircle, tone: tones.purple, sparkline: data?.chartSeries.map((item) => item.comments) || [] },
          { label: 'Bookmarks', value: data?.metrics.bookmarks, icon: Bookmark, tone: tones.orange, sparkline: data?.chartSeries.map((item) => item.bookmarks) || [] },
        ].map((card) => (
          <MetricCard key={card.label} label={card.label} value={card.value} change={null} icon={card.icon} iconTone={card.tone} sparkline={card.sparkline} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <SectionCard title="Performance Trend" subtitle="Recent story engagement over time." className="xl:col-span-8">
          {loading ? (
            <div className="h-[320px] animate-pulse rounded-[20px] bg-slate-100" />
          ) : data?.chartSeries.length ? (
            <MultiLineChart
              data={data.chartSeries}
              series={[
                { key: 'views', label: 'Views', color: '#1677ff' },
                { key: 'likes', label: 'Likes', color: '#12b76a' },
                { key: 'comments', label: 'Comments', color: '#8b5cf6' },
                { key: 'bookmarks', label: 'Bookmarks', color: '#f79009' },
              ]}
            />
          ) : (
            <EmptyState title="Not enough data yet" description="Publish stories and start building your analytics trend." />
          )}
        </SectionCard>

        <SectionCard title="Content Mix" subtitle="A quick look at how your story engagement is distributed." className="xl:col-span-4">
          {loading ? (
            <div className="h-[320px] animate-pulse rounded-[20px] bg-slate-100" />
          ) : data?.chartSeries.length ? (
            <BarTrendChart
              data={[
                { label: 'Views', value: data.metrics.views },
                { label: 'Likes', value: data.metrics.likes },
                { label: 'Comments', value: data.metrics.comments },
                { label: 'Bookmarks', value: data.metrics.bookmarks },
              ]}
            />
          ) : (
            <EmptyState title="No engagement yet" description="Analytics will appear once your stories begin collecting activity." action={<BarChart3 className="mx-auto h-8 w-8 text-[var(--dashboard-primary)]" />} />
          )}
        </SectionCard>
      </div>

      <SectionCard title="Top Performing Stories" subtitle="Your strongest stories ranked by engagement.">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-20 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : data?.topStories.length ? (
          <div className="space-y-4">
            {data.topStories.map((story, index) => (
              <div key={story._id} className="flex flex-col gap-4 rounded-[18px] border border-[var(--dashboard-border)] p-4 lg:flex-row lg:items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--dashboard-primary-soft)] font-semibold text-[var(--dashboard-primary)]">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-lg font-semibold text-[var(--dashboard-text-primary)]">{story.title}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-[var(--dashboard-text-secondary)]">
                    <span>{formatNumber(story.views || 0)} views</span>
                    <span>{formatNumber(story.likes || 0)} likes</span>
                    <span>{formatNumber(story.commentsCount || 0)} comments</span>
                    <span>{formatNumber(story.bookmarks || 0)} bookmarks</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No top stories yet" description="Once you have published stories with activity, the best performers will appear here." />
        )}
      </SectionCard>
    </div>
  );
}
