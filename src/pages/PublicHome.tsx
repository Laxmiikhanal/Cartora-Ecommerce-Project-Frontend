import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  FileCode2,
  Heart,
  MessageSquare,
  MessagesSquare,
  MonitorSmartphone,
  MoonStar,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import type { Blog } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  estimateReadTime,
  extractExcerpt,
  formatCompactNumber,
  getAuthorAvatar,
} from '../lib/media';
import SectionHeader from '../components/landing/SectionHeader';
import StoryCard, { type LandingStory } from '../components/landing/StoryCard';
import TopicCard from '../components/landing/TopicCard';
import { brand, brandSignature } from '../config/brand';

interface StoryMetrics {
  commentsCount: number;
}

const defaultTopicMeta: Record<string, { accentClass: string; icon: typeof FileCode2 }> = {
  JavaScript: { accentClass: 'bg-amber-100 text-amber-600', icon: FileCode2 },
  TypeScript: { accentClass: 'bg-blue-100 text-blue-700', icon: FileCode2 },
  React: { accentClass: 'bg-cyan-100 text-cyan-600', icon: Sparkles },
  'Node.js': { accentClass: 'bg-emerald-100 text-emerald-600', icon: Server },
  Python: { accentClass: 'bg-yellow-100 text-yellow-700', icon: MonitorSmartphone },
  DevOps: { accentClass: 'bg-indigo-100 text-indigo-600', icon: Database },
  More: { accentClass: 'bg-slate-100 text-slate-600', icon: MoonStar },
};

const testimonials = [
  {
    quote:
      `${brand.name} is my go-to platform for learning new technologies and sharing my experiences with the community.`,
    name: 'James Wilson',
    role: 'Full Stack Developer',
  },
  {
    quote:
      'The security features give me peace of mind while I focus on writing and sharing knowledge.',
    name: 'Priya Sharma',
    role: 'Backend Developer',
  },
  {
    quote:
      'An amazing platform with a supportive community of developers. Highly recommended!',
    name: 'David Kim',
    role: 'DevOps Engineer',
  },
];

const trustIndicators = [
  { label: 'Secure & Private', icon: ShieldCheck },
  { label: 'MFA Protected', icon: CheckCircle2 },
  { label: 'Built for Developer Teams', icon: Code2 },
];

export default function PublicHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [storyMetrics, setStoryMetrics] = useState<Record<string, StoryMetrics>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const { data } = await api.get('/blogs');
        const fetchedBlogs: Blog[] = (data.blogs ?? []).filter(
          (blog: Blog) => blog.status === 'published'
        );
        setBlogs(fetchedBlogs);

        const selectedIds = [...fetchedBlogs]
          .sort((left, right) => right.likes - left.likes)
          .slice(0, 6)
          .map((blog) => blog._id);

        const metricsEntries = await Promise.all(
          selectedIds.map(async (blogId) => {
            try {
              const response = await api.get(`/blogs/${blogId}/comments`);
              return [blogId, { commentsCount: response.data.comments.length }] as const;
            } catch {
              return [blogId, { commentsCount: 0 }] as const;
            }
          })
        );

        setStoryMetrics(Object.fromEntries(metricsEntries));
      } catch {
        toast.error('Failed to load stories');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const featuredStories = useMemo<LandingStory[]>(() => {
    return [...blogs]
      .sort((left, right) => {
        const leftScore = left.likes + (storyMetrics[left._id]?.commentsCount ?? 0);
        const rightScore = right.likes + (storyMetrics[right._id]?.commentsCount ?? 0);
        return rightScore - leftScore;
      })
      .slice(0, 3)
      .map((blog) => ({
        id: blog._id,
        title: blog.title,
        excerpt: blog.excerpt || extractExcerpt(blog.content, 180),
        coverImage: blog.coverImage,
        category: blog.category || blog.tags[0] || 'Developer',
        author: {
          name: blog.author.name,
          avatar: blog.author.avatar,
        },
        publishedAt: blog.publishedAt || blog.createdAt,
        readTime: blog.readTime || estimateReadTime(blog.content),
        likes: blog.likes,
        commentsCount: storyMetrics[blog._id]?.commentsCount ?? 0,
      }));
  }, [blogs, storyMetrics]);

  const topics = useMemo(() => {
    const tagCounts = new Map<string, number>();

    blogs.forEach((blog) => {
      blog.tags.forEach((tag) => {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      });
    });

    const sortedTopics = [...tagCounts.entries()]
      .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));

    const topTopics = sortedTopics.slice(0, 6).map(([topicName, tagCount], index) => {
      const fallbackMeta = [
        { accentClass: 'bg-amber-100 text-amber-600', icon: FileCode2 },
        { accentClass: 'bg-blue-100 text-blue-700', icon: FileCode2 },
        { accentClass: 'bg-cyan-100 text-cyan-600', icon: Sparkles },
        { accentClass: 'bg-emerald-100 text-emerald-600', icon: Server },
        { accentClass: 'bg-yellow-100 text-yellow-700', icon: MonitorSmartphone },
        { accentClass: 'bg-indigo-100 text-indigo-600', icon: Database },
      ][index % 6];

      const meta = defaultTopicMeta[topicName] || fallbackMeta;

      return {
        name: topicName,
        countLabel: `${formatCompactNumber(tagCount)} ${tagCount === 1 ? 'story' : 'stories'}`,
        to: `/explore?tag=${encodeURIComponent(topicName)}`,
        accentClass: meta.accentClass,
        icon: meta.icon,
      };
    });

    const remainingCount = sortedTopics.slice(6).reduce((sum, [, count]) => sum + count, 0);

    if (!topTopics.length) {
      return [
        {
          name: 'Topics',
          countLabel: '0 stories',
          to: '/explore',
          accentClass: defaultTopicMeta.More.accentClass,
          icon: defaultTopicMeta.More.icon,
        },
      ];
    }

    return remainingCount > 0
      ? [
          ...topTopics,
          {
            name: 'More',
            countLabel: `${formatCompactNumber(remainingCount)} stories`,
            to: '/explore',
            accentClass: defaultTopicMeta.More.accentClass,
            icon: defaultTopicMeta.More.icon,
          },
        ]
      : topTopics;
  }, [blogs]);

  const stats = useMemo(() => {
    const likes = blogs.reduce((sum, blog) => sum + blog.likes, 0);
    const comments = Object.values(storyMetrics).reduce(
      (sum, metric) => sum + metric.commentsCount,
      0
    );

    return [
      {
        label: 'Creators',
        value: formatCompactNumber(
          new Set(blogs.map((blog) => blog.author?._id || blog.author?.name)).size
        ),
        icon: Users,
      },
      {
        label: 'Stories Published',
        value: formatCompactNumber(blogs.length),
        icon: FileCode2,
      },
      {
        label: 'Likes',
        value: formatCompactNumber(likes),
        icon: Heart,
      },
      {
        label: 'Comments',
        value: formatCompactNumber(comments),
        icon: MessagesSquare,
      },
    ];
  }, [blogs, storyMetrics]);

  const handleStartWriting = () => {
    navigate(user ? '/write' : '/login');
  };

  return (
    <main className="bg-white text-slate-950">
      <section className="relative overflow-hidden bg-[#061426] pt-28 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(22,119,255,0.22),transparent_30%),radial-gradient(circle_at_80%_30%,rgba(56,189,248,0.12),transparent_24%)]" />
        <div className="absolute inset-x-0 top-0 h-full bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:80px_80px] opacity-20" />

        <div className="relative mx-auto grid min-h-[680px] max-w-[1240px] items-center gap-16 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:pb-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-100">
              <Sparkles className="h-4 w-4 text-blue-300" />
              {brand.communityLabel}
            </span>

            <h1 className="mt-8 max-w-xl text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-[68px] lg:leading-[1.04]">
              Teams
              <br />
              publish. Ideas
              <br />
              <span className="text-blue-400">compound.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              {brand.name} is where developers, product engineers, and technical teams turn lessons
              into polished stories, trusted documentation, and community momentum.
            </p>
            <p className="mt-3 text-sm uppercase tracking-[0.18em] text-blue-200/80">
              {brandSignature}
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/explore"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-7 text-base font-semibold text-white shadow-[0_16px_36px_rgba(22,119,255,0.35)] transition hover:-translate-y-0.5 hover:bg-blue-500"
              >
                Explore Stories
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={handleStartWriting}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-7 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Start Writing
                <FileCode2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
              {trustIndicators.map((indicator) => {
                const Icon = indicator.icon;

                return (
                  <span key={indicator.label} className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 text-blue-400" />
                    {indicator.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-x-10 top-14 h-64 rounded-full bg-blue-600/20 blur-3xl" />
            <div className="absolute right-0 top-10 hidden h-72 w-72 rounded-full border border-blue-400/15 lg:block" />
            <div className="absolute right-12 top-24 hidden h-96 w-96 rounded-full border border-blue-400/10 lg:block" />

            <span className="landing-chip absolute left-8 top-4 bg-purple-500/90 text-white">React</span>
            <span className="landing-chip absolute left-0 top-64 bg-blue-500/90 text-white">Node.js</span>
            <span className="landing-chip absolute right-0 top-60 bg-orange-500/90 text-white">TypeScript</span>
            <span className="landing-chip absolute bottom-8 left-32 bg-emerald-500/90 text-white">MongoDB</span>
            <span className="landing-chip absolute right-8 top-24 bg-amber-400 text-slate-950">JS</span>

            <div className="relative mx-auto max-w-[560px] rounded-[28px] border border-white/10 bg-[rgba(10,24,47,0.72)] p-5 shadow-[0_24px_80px_rgba(2,8,23,0.45)] backdrop-blur">
              <div className="mb-5 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>

              <div className="grid gap-4 md:grid-cols-[160px_1fr]">
                <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                  <div className="space-y-3">
                    {[...Array(8)].map((_, index) => (
                      <div
                        key={index}
                        className="h-2.5 rounded-full bg-white/10"
                        style={{ width: `${92 - index * 7}%` }}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/5 bg-[#091321] p-6 text-sm leading-8 text-slate-300 shadow-inner shadow-blue-500/5">
                  <p className="text-orange-300">function inspire() {'{'}</p>
                  <p className="pl-5 text-slate-200">return community</p>
                  <p className="pl-8 text-cyan-300">.share(knowledge)</p>
                  <p className="pl-8 text-blue-300">.help(others)</p>
                  <p className="pl-8 text-emerald-300">.grow(together);</p>
                  <p className="text-orange-300">{'}'}</p>
                  <p className="mt-4 text-lime-300">inspire();</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Featured Stories"
            subtitle={`Handpicked technical reads from the ${brand.name} community`}
            linkLabel="View all featured"
            linkTo="/explore"
          />

          {loading ? (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
                >
                  <div className="h-56 animate-pulse bg-slate-100" />
                  <div className="space-y-4 p-6">
                    <div className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
                    <div className="h-6 w-5/6 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-4 w-full animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-4 w-2/3 animate-pulse rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {featuredStories.length ? (
                featuredStories.map((story) => <StoryCard key={story.id} story={story} />)
              ) : (
                <div className="md:col-span-2 xl:col-span-3">
                  <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 px-8 py-14 text-center">
                    <h3 className="text-2xl font-semibold tracking-tight text-slate-950">
                      No published stories yet
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                      This section will automatically show stories from the backend once authors publish them.
                    </p>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={handleStartWriting}
                        className="inline-flex h-12 items-center justify-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
                      >
                        Publish the first story
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section id="topics" className="bg-[#f8fbff] py-20 sm:py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Explore by Topics"
            subtitle="Discover engineering topics, stacks, and delivery practices your team cares about"
            linkLabel="Browse all tags"
            linkTo="/explore"
          />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-7">
            {topics.map((topic) => (
              <TopicCard key={topic.name} {...topic} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(180deg,#eef6ff_0%,#f9fbff_100%)] py-16">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] border border-blue-100 bg-white/70 px-6 py-10 shadow-[0_20px_60px_rgba(22,119,255,0.08)] backdrop-blur sm:px-10">
            <h2 className="text-center text-3xl font-semibold tracking-tight text-slate-950">
              A growing community of builders
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-4 md:divide-x md:divide-slate-200">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div key={stat.label} className="px-4 text-center">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Icon className="h-6 w-6" />
                    </span>
                    <p className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Loved by modern teams
            </h2>
            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              See what our community has to say
            </p>
          </div>

          <div className="mt-10 grid gap-6 overflow-x-auto pb-2 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.name}
                className="min-w-[290px] rounded-[28px] border border-slate-200 bg-white p-7 shadow-[0_12px_32px_rgba(15,23,42,0.06)]"
              >
                <Star className="h-8 w-8 text-slate-300" />
                <p className="mt-6 text-base leading-8 text-slate-600">{testimonial.quote}</p>
                <div className="mt-8 flex items-center gap-3">
                  <img
                    src={getAuthorAvatar(testimonial.name)}
                    alt={testimonial.name}
                    className="h-11 w-11 rounded-full object-cover"
                    loading="lazy"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{testimonial.name}</p>
                    <p className="text-xs text-slate-500">{testimonial.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex justify-center gap-2">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={`h-2.5 rounded-full ${
                  index === 1 ? 'w-6 bg-blue-600' : 'w-2.5 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white pb-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#071426_0%,#0a1d3a_70%,#0f2d59_100%)] px-6 py-10 text-white shadow-[0_26px_80px_rgba(2,8,23,0.24)] sm:px-10 lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:px-14 lg:py-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(22,119,255,0.18),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(56,189,248,0.12),transparent_22%)]" />
            <div className="relative">
              <h2 className="text-4xl font-semibold tracking-tight">Ready to launch your next story?</h2>
              <p className="mt-4 max-w-lg text-base leading-8 text-slate-300">
                Launch your publishing workflow on {brand.name} and give every story the same
                premium system it deserves.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleStartWriting}
                  className="inline-flex h-14 items-center justify-center rounded-2xl bg-blue-600 px-6 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-500"
                >
                  Start Writing Now
                </button>
                <Link
                  to={user ? '/dashboard' : '/register'}
                  className="inline-flex h-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-6 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Join the Community
                </Link>
              </div>
            </div>

            <div className="relative mt-12 lg:mt-0">
              <div className="absolute -left-4 top-1/3 hidden h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/80 shadow-[0_16px_32px_rgba(22,119,255,0.25)] md:flex">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div className="absolute right-6 top-3 hidden h-12 w-12 items-center justify-center rounded-2xl bg-white/10 md:flex">
                <Heart className="h-5 w-5 text-blue-300" />
              </div>

              <div className="rounded-[28px] border border-white/10 bg-[#081321]/85 p-4 shadow-[0_18px_48px_rgba(2,8,23,0.45)]">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-300" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <div className="rounded-2xl bg-[#0b1728] p-5 text-sm text-slate-300">
                  <div className="space-y-3">
                    {[92, 72, 88, 64, 78].map((width) => (
                      <div key={width} className="h-2.5 rounded-full bg-white/10" style={{ width: `${width}%` }} />
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                    <p className="text-blue-300">publishStory({'{'}</p>
                    <p className="pl-4 text-slate-300">title: "Build for developers",</p>
                    <p className="pl-4 text-slate-300">security: "mfa-enabled",</p>
                    <p className="pl-4 text-slate-300">status: "ready"</p>
                    <p className="text-blue-300">{'}'});</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
