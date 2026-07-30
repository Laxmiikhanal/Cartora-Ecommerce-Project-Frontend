import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import 'katex/dist/katex.min.css';
import 'highlight.js/styles/github.css';
import { ArrowRight, Image as ImageIcon, Loader2, Save, Sparkles } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { uploadFile } from '../utils/fileUpload';
import { QuillModules, QuillFormats } from '../utils/editorConfig';
import { DeltaStatic } from 'quill';

interface BlogForm {
  title: string;
  slug: string;
  excerpt: string;
  tags: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  coverImage: FileList;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function WriteBlog() {
  const [content, setContent] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverImagePreview, setCoverImagePreview] = useState<string>('');
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState<string | null>(null);
  const navigate = useNavigate();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<BlogForm>({
    defaultValues: {
      category: 'Engineering',
      status: 'draft',
      featured: false,
    },
  });

  const title = watch('title');

  const handleEditorChange = (nextContent: string, delta: DeltaStatic, source: string, editor: any) => {
    setContent(nextContent);
    const chars = editor.getLength() - 1;
    const text = editor.getText();
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    setCharCount(chars);
    setWordCount(words);
    setReadingTime(Math.ceil(words / 200));
  };

  const seoDescriptionFallback = useMemo(() => {
    return content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
  }, [content]);

  const handleCoverImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setCoverImagePreview('');
      setUploadedCoverUrl(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.error('Only JPEG, PNG and WebP images are allowed');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setCoverImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    try {
      const toastId = toast.loading('Uploading cover image...');
      const url = await uploadFile(file, 'cover-');
      setUploadedCoverUrl(url);
      toast.dismiss(toastId);
      toast.success('Cover image uploaded successfully');
    } catch {
      toast.error('Failed to upload cover image');
    }
  };

  const onSubmit = async (data: BlogForm) => {
    if (!content.trim() || content === '<p><br></p>') {
      toast.error('Please add some content to your story');
      return;
    }

    try {
      setIsSubmitting(true);
      const tags = data.tags.split(',').map((tag) => tag.trim()).filter(Boolean);

      await api.post('/blogs', {
        title: data.title,
        slug: data.slug || undefined,
        excerpt: data.excerpt || seoDescriptionFallback,
        content,
        coverImage: uploadedCoverUrl,
        tags,
        category: data.category,
        status: data.status,
        featured: data.featured,
        seoTitle: data.seoTitle || data.title,
        seoDescription: data.seoDescription || seoDescriptionFallback,
        canonicalUrl: data.canonicalUrl || undefined,
      });

      toast.success(data.status === 'draft' ? 'Draft saved successfully' : 'Story published successfully');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save story');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
        <div className="flex items-start justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles className="h-4 w-4" />
              Cartora composer
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950">Write your next story</h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              Build a polished technical article with strong metadata, cleaner SEO, and a clearer editorial workflow.
            </p>
          </div>

          <div className="rounded-[28px] bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p>{wordCount} words</p>
            <p className="mt-1">{readingTime} min read</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div>
            <input
              {...register('title', { required: 'Title is required' })}
              placeholder="Enter a story title"
              className="w-full border-none bg-transparent text-4xl font-semibold tracking-tight text-slate-950 outline-none placeholder:text-slate-400"
            />
            {errors.title ? <p className="mt-2 text-sm text-red-600">{errors.title.message}</p> : null}
          </div>

          <div className="rounded-[28px] border border-slate-200 overflow-hidden">
            <ReactQuill
              theme="snow"
              value={content}
              onChange={handleEditorChange}
              modules={QuillModules}
              formats={QuillFormats}
              placeholder="Write your story, tutorial, breakdown, or engineering note here..."
              className="h-[500px] mb-12"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
              <span>{charCount} characters</span>
              <span>{wordCount} words</span>
              <span>{readingTime} min read</span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex h-12 items-center rounded-2xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 items-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
              {watch('status') === 'draft' ? 'Save draft' : 'Publish story'}
            </button>
          </div>
        </form>
      </section>

      <aside className="space-y-6">
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <h2 className="text-xl font-semibold text-slate-950">Editorial metadata</h2>
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Slug</label>
              <input {...register('slug')} className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Excerpt</label>
              <textarea {...register('excerpt')} rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-400" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
                <input {...register('category')} className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                <select {...register('status')} className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Tags</label>
              <input
                {...register('tags', { required: 'At least one tag is required' })}
                placeholder="react, nodejs, security"
                className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
              />
            </div>
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">
              <input type="checkbox" {...register('featured')} className="rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
              Mark as featured candidate
            </label>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <h2 className="text-xl font-semibold text-slate-950">Cover image</h2>
          <div className="mt-5">
            <input
              {...register('coverImage')}
              type="file"
              accept="image/*"
              onChange={handleCoverImageChange}
              className="hidden"
              id="cover-image"
            />
            <label
              htmlFor="cover-image"
              className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500"
            >
              {coverImagePreview ? (
                <img src={coverImagePreview} alt="Cover preview" className="h-full w-full rounded-[28px] object-cover" />
              ) : (
                <>
                  <ImageIcon className="h-10 w-10" />
                  <p className="mt-3 text-sm font-medium">Upload cover image</p>
                  <p className="mt-1 text-xs">JPEG, PNG, WebP up to 5MB</p>
                </>
              )}
            </label>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <h2 className="text-xl font-semibold text-slate-950">SEO basics</h2>
          <div className="mt-5 space-y-4">
            <input {...register('seoTitle')} placeholder={title || 'SEO title'} className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
            <textarea {...register('seoDescription')} placeholder={seoDescriptionFallback || 'SEO description'} rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-400" />
            <input {...register('canonicalUrl')} placeholder="Canonical URL" className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
          </div>
        </div>
      </aside>
    </main>
  );
}
