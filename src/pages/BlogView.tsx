import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, Eye, Heart, MessageSquare, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { Blog } from '../types';
import CommentSection from '../components/CommentSection';
import { useConfirmDialog } from '../context/ConfirmDialogContext';
import { toggleStoryBookmark, toggleStoryLike } from '../services/workspaceService';
import { resolveImageUrl } from '../lib/media';

export default function BlogView() {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { confirm } = useConfirmDialog();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await api.get(`/blogs/${id}`);
        setBlog(data.blog);
      } catch {
        toast.error('Failed to fetch story');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleLike = async () => {
    if (!user) {
      toast.error('Please log in to like this story.');
      navigate('/login');
      return;
    }

    try {
      const data = await toggleStoryLike(id!, blog?.hasLiked);
      setBlog((current) => (current ? { ...current, likes: data.likes, hasLiked: data.hasLiked } : current));
    } catch {
      toast.error('Failed to like story');
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error('Please log in to bookmark this story.');
      navigate('/login');
      return;
    }

    try {
      const data = await toggleStoryBookmark(id!, blog?.hasBookmarked);
      setBlog((current) =>
        current ? { ...current, bookmarks: data.bookmarks, hasBookmarked: data.hasBookmarked } : current
      );
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Archive story',
      message: 'This story will be archived from the active publishing flow.',
      confirmLabel: 'Archive story',
      tone: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/blogs/${id}`);
      toast.success('Story archived successfully');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to archive story');
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 pt-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
            <div className="h-[420px] animate-pulse bg-slate-100" />
          </div>
        </div>
      </main>
    );
  }

  if (!blog) {
    return (
      <main className="min-h-screen bg-slate-50 pt-32">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-semibold text-slate-950">Story not found</h1>
          <p className="mt-4 text-slate-600">This article may have been archived or moved.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">
            Return to Explore
          </Link>
        </div>
      </main>
    );
  }

  const isAuthor = user?._id === blog.author._id;

  return (
    <main className="bg-[#f6f8fc] pb-20 pt-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link to="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" />
          Back to explore
        </Link>

        <article className="mt-6 overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <img src={resolveImageUrl(blog.coverImage)} alt={blog.title} className="h-[420px] w-full object-cover" />

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                    {blog.category || 'Engineering'}
                  </span>
                  {blog.featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  ) : null}
                </div>

                <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                  {blog.title}
                </h1>
                <p className="mt-5 text-lg leading-8 text-slate-600">
                  {blog.excerpt || 'A thoughtful technical story published on Cartora.'}
                </p>
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 lg:w-[280px]">
                <div className="flex items-center gap-3">
                  <img
                    src={blog.author.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(blog.author.name)}`}
                    alt={blog.author.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-slate-950">{blog.author.name}</p>
                    <p className="text-sm text-slate-500">
                      Published {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 text-center text-sm text-slate-600">
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="font-semibold text-slate-950">{blog.readTime}</p>
                    <p className="mt-1 text-xs">Min read</p>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="font-semibold text-slate-950">{blog.likes}</p>
                    <p className="mt-1 text-xs">Likes</p>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-3">
                    <p className="font-semibold text-slate-950">{blog.views || 0}</p>
                    <p className="mt-1 text-xs">Views</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-slate-200 py-5">
              <button
                type="button"
                onClick={handleLike}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
                  blog.hasLiked ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-700 hover:border-rose-200 hover:text-rose-600'
                }`}
              >
                <Heart className="h-4 w-4" />
                {blog.hasLiked ? 'Liked' : 'Appreciate story'}
              </button>
              <button
                type="button"
                onClick={handleBookmark}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
                  blog.hasBookmarked ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:border-blue-200 hover:text-blue-700'
                }`}
              >
                <Bookmark className="h-4 w-4" />
                {blog.hasBookmarked ? 'Bookmarked' : 'Save story'}
              </button>
              <a
                href="#comments"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
              >
                <MessageSquare className="h-4 w-4" />
                Jump to comments
              </a>
              <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                <Eye className="h-4 w-4" />
                {blog.views || 0} views
              </span>

              {isAuthor ? (
                <div className="ml-auto flex items-center gap-3">
                  <Link
                    to={`/edit/${blog._id}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Archive
                  </button>
                </div>
              ) : null}
            </div>

            <div
              className="prose prose-lg mt-10 max-w-none prose-headings:text-slate-950 prose-p:text-slate-700 prose-strong:text-slate-950"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </div>
        </article>

        <div id="comments" className="mt-10">
          <CommentSection blogId={blog._id} />
        </div>
      </div>
    </main>
  );
}
