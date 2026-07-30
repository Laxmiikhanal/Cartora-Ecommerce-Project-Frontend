import React, { useEffect, useState } from 'react';
import type { Blog } from '../types';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Eye, Heart, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { useConfirmDialog } from '../context/ConfirmDialogContext';
import { resolveImageUrl } from '../lib/media';

interface BlogCardProps {
  blog: Blog;
  onLike?: () => void;
  onDelete?: () => void;
}

export default function BlogCard({ blog, onLike, onDelete }: BlogCardProps) {
  const { user } = useAuth();
  const [commentCount, setCommentCount] = useState(0);
  const { confirm } = useConfirmDialog();
  const isAuthor = user?._id === blog.author._id;
  const cleanExcerpt =
    blog.excerpt || blog.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);

  useEffect(() => {
    const fetchCommentCount = async () => {
      try {
        const { data } = await api.get(`/blogs/${blog._id}/comments`);
        setCommentCount(data.comments.length);
      } catch {
        setCommentCount(0);
      }
    };

    fetchCommentCount();
  }, [blog._id]);

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Archive story',
      message: 'This story will be archived from the active feed. You can restore it later from admin tools.',
      confirmLabel: 'Archive story',
      tone: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/blogs/${blog._id}`);
      toast.success('Story archived successfully');
      onDelete?.();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to archive story');
    }
  };

  return (
    <article className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
      <Link to={`/blogs/${blog._id}`} className="block">
        <img
          src={resolveImageUrl(blog.coverImage)}
          alt={blog.title}
          className="h-56 w-full object-cover"
        />
      </Link>

      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            {blog.category || blog.tags[0] || 'Story'}
          </span>
          <span className="text-xs text-slate-500">
            {blog.readTime} min read
          </span>
        </div>

        <Link to={`/blogs/${blog._id}`} className="mt-4 block">
          <h3 className="text-2xl font-semibold tracking-tight text-slate-950 transition hover:text-blue-700">
            {blog.title}
          </h3>
        </Link>

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600">{cleanExcerpt}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {blog.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-3">
            <img
              src={blog.author.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(blog.author.name)}`}
              alt={blog.author.name}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div>
              <p className="text-sm font-semibold text-slate-950">{blog.author.name}</p>
              <p className="text-xs text-slate-500">
                {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-500">
            <button
              type="button"
              onClick={onLike}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:text-rose-600"
            >
              <Heart className="h-4 w-4" />
              {blog.likes}
            </button>
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4" />
              {commentCount}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {blog.views || 0}
            </span>

            {isAuthor ? (
              <div className="ml-2 flex items-center gap-2">
                <Link
                  to={`/edit/${blog._id}`}
                  className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:text-blue-700"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
