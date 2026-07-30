import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import BlogCard from '../components/BlogCard';
import { Blog } from '../types';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

export default function Explore() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    setSearchTerm(searchParams.get('search') ?? '');
    setSelectedTag(searchParams.get('tag') ?? '');
  }, [searchParams]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const { data } = await api.get('/blogs');
        setBlogs(data.blogs);
      } catch {
        toast.error('Failed to fetch stories');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const haystack = `${blog.title} ${blog.excerpt || ''} ${blog.content}`.toLowerCase();
      const matchesSearch = !searchTerm || haystack.includes(searchTerm.toLowerCase());
      const matchesTag = !selectedTag || blog.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    });
  }, [blogs, searchTerm, selectedTag]);

  const tags = useMemo(() => {
    return [...new Set(blogs.flatMap((blog) => blog.tags))].sort();
  }, [blogs]);

  const updateSearchParams = (nextSearch: string, nextTag: string) => {
    const nextParams = new URLSearchParams();
    if (nextSearch.trim()) {
      nextParams.set('search', nextSearch.trim());
    }
    if (nextTag) {
      nextParams.set('tag', nextTag);
    }
    setSearchParams(nextParams);
  };

  return (
    <main className="bg-[#f6f8fc] pb-20 pt-28">
      <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, stack, pattern, or workflow"
                value={searchTerm}
                onChange={(event) => updateSearchParams(event.target.value, selectedTag)}
                className="h-14 w-full rounded-2xl border border-slate-200 pl-12 pr-4 text-sm text-slate-950 outline-none transition focus:border-blue-400"
              />
            </div>
            <div className="relative lg:w-72">
              <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <select
                value={selectedTag}
                onChange={(event) => updateSearchParams(searchTerm, event.target.value)}
                className="h-14 w-full appearance-none rounded-2xl border border-slate-200 pl-12 pr-4 text-sm text-slate-950 outline-none transition focus:border-blue-400"
              >
                <option value="">All topics</option>
                {tags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Stories</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{blogs.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Topics</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{tags.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 col-span-2 sm:col-span-1">
              <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Results</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{filteredBlogs.length}</p>
            </div>
          </div>

          {selectedTag || searchTerm ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {selectedTag ? (
                <button
                  type="button"
                  onClick={() => updateSearchParams(searchTerm, '')}
                  className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                >
                  Topic: {selectedTag}
                </button>
              ) : null}
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => updateSearchParams('', selectedTag)}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  Search: {searchTerm}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <section className="mt-10">
          {loading ? (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((index) => (
                <div key={index} className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
                  <div className="h-56 animate-pulse bg-slate-100" />
                  <div className="space-y-4 p-6">
                    <div className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
                    <div className="h-6 w-5/6 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-4 w-full animate-pulse rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredBlogs.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-12 text-center shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
              <Compass className="mx-auto h-10 w-10 text-slate-400" />
              <h2 className="mt-5 text-2xl font-semibold text-slate-950">No stories match this view.</h2>
              <p className="mt-3 text-slate-600">
                Clear your filters or try a broader search to uncover more developer stories.
              </p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
