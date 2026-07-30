import React from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { extractExcerpt, formatCompactNumber, formatStoryDate, getAuthorAvatar, resolveImageUrl } from '../../lib/media';

export interface LandingStory {
  id: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  category: string;
  author: {
    name: string;
    avatar?: string;
  };
  publishedAt: string;
  readTime: number;
  likes: number;
  commentsCount: number;
}

interface StoryCardProps {
  story: LandingStory;
}

export default function StoryCard({ story }: StoryCardProps) {
  const imageSrc = resolveImageUrl(story.coverImage);

  return (
    <Link
      to={`/blogs/${story.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_16px_48px_rgba(15,23,42,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      <div className="overflow-hidden">
        <img
          src={imageSrc}
          alt={story.title}
          className="h-56 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = resolveImageUrl();
          }}
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {story.category}
          </span>
          <span className="text-xs font-medium text-slate-400">{story.readTime} min read</span>
        </div>

        <h3 className="text-xl font-semibold leading-tight text-slate-950 transition group-hover:text-blue-600">
          {story.title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-500">{extractExcerpt(story.excerpt, 118)}</p>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={getAuthorAvatar(story.author.name, story.author.avatar)}
              alt={story.author.name}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-blue-100"
              loading="lazy"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900">{story.author.name}</p>
              <p className="text-xs text-slate-400">{formatStoryDate(story.publishedAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-slate-400" />
              {formatCompactNumber(story.likes)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4 text-slate-400" />
              {formatCompactNumber(story.commentsCount)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
