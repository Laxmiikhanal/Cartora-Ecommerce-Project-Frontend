import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { ArrowRight, Image as ImageIcon, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { uploadFile } from '../utils/fileUpload';
import { QuillModules, QuillFormats } from '../utils/editorConfig';
import { DeltaStatic } from 'quill';
import type { AxiosError } from 'axios';
import { Blog } from '../types';
import { useConfirmDialog } from '../context/ConfirmDialogContext';
import { resolveImageUrl } from '../lib/media';

interface BlogForm {
  slug: string;
  excerpt: string;
  title: string;
  tags: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  coverImage: FileList;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_TITLE_LENGTH = 100;
const MAX_TAGS = 5;

export default function EditBlog() {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [charCount, setCharCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverImagePreview, setCoverImagePreview] = useState<string>('');
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { confirm } = useConfirmDialog();
  
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<BlogForm>({
    defaultValues: {
      category: 'Engineering',
      status: 'draft',
      featured: false,
    },
  });

  useEffect(() => {
    fetchBlog();
  }, [id]);

  useEffect(() => {
    const plainText = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const chars = plainText.length;
    const words = plainText ? plainText.split(/\s+/).filter((word) => word.length > 0).length : 0;
    setCharCount(chars);
    setWordCount(words);
    setReadingTime(Math.max(1, Math.ceil(words / 200)));
  }, [content]);

  const fetchBlog = async () => {
    try {
      const { data } = await api.get(`/blogs/${id}/edit`);
      setBlog(data.blog);
      setContent(data.blog.content);
      setValue('title', data.blog.title);
      setValue('slug', data.blog.slug || '');
      setValue('excerpt', data.blog.excerpt || '');
      setValue('tags', data.blog.tags.join(', '));
      setValue('category', data.blog.category || 'Engineering');
      setValue('status', data.blog.status || 'draft');
      setValue('featured', Boolean(data.blog.featured));
      setValue('seoTitle', data.blog.seoTitle || data.blog.title);
      setValue('seoDescription', data.blog.seoDescription || data.blog.excerpt || '');
      setValue('canonicalUrl', data.blog.canonicalUrl || '');
      setCoverImagePreview(resolveImageUrl(data.blog.coverImage));
      setUploadedCoverUrl(data.blog.coverImage);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(axiosError.response?.data?.message || 'Failed to fetch blog');
      navigate('/dashboard/stories');
    } finally {
      setLoading(false);
    }
  };

  const handleEditorChange = (nextContent: string, _delta: DeltaStatic, _source: string, _editor: unknown) => {
    setContent(nextContent);
  };

  const handleCoverImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      toast.dismiss();
      setUploadError('No file selected');
      setValue('coverImage', undefined as unknown as FileList);
      setCoverImagePreview(resolveImageUrl(blog?.coverImage));
      setUploadedCoverUrl(blog?.coverImage || null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.dismiss();
      setUploadError('Image size should be less than 5MB');
      toast.error('Image size should be less than 5MB');
      setValue('coverImage', undefined as unknown as FileList);
      setCoverImagePreview(resolveImageUrl(blog?.coverImage));
      setUploadedCoverUrl(blog?.coverImage || null);
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.dismiss();
      setUploadError('Only JPEG, PNG and WebP images are allowed');
      toast.error('Only JPEG, PNG and WebP images are allowed');
      setValue('coverImage', undefined as unknown as FileList);
      setCoverImagePreview(resolveImageUrl(blog?.coverImage));
      setUploadedCoverUrl(blog?.coverImage || null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    try {
      const toastId = toast.loading('Uploading cover image...');
      setUploadError(null);
      const url = await uploadFile(file, 'cover-');
      if (url) {
        setUploadedCoverUrl(url);
        setValue('coverImage', e.target.files as unknown as FileList, { shouldValidate: true });
        toast.dismiss(toastId);
        toast.success('Cover image uploaded successfully');
      }
    } catch (error) {
      console.error('Cover image upload error:', error);
      setUploadError('Failed to upload image');
      toast.dismiss();
      toast.error('Failed to upload cover image. Please try again.');
      setValue('coverImage', undefined as unknown as FileList);
      setCoverImagePreview(resolveImageUrl(blog?.coverImage));
      setUploadedCoverUrl(blog?.coverImage || null);
    }
  };

  const onSubmit = async (data: BlogForm) => {
    let toastId: string | undefined;
    
    try {
      setIsSubmitting(true);
      toastId = toast.loading('Updating blog...');

      const trimmedContent = content.trim();
      if (!trimmedContent || trimmedContent === '<p><br></p>') {
        toast.error('Please add some content to your blog');
        toast.dismiss(toastId);
        setIsSubmitting(false);
        return;
      }

      const tags = data.tags.split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      if (tags.length > MAX_TAGS) {
        toast.dismiss(toastId);
        setIsSubmitting(false);
        toast.error(`Please use ${MAX_TAGS} tags or fewer`);
        return;
      }

      if (tags.length === 0) {
        toast.dismiss(toastId);
        setIsSubmitting(false);
        toast.error('Please add at least one tag');
        return;
      }

      const seoDescriptionFallback = trimmedContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

      const blogData = {
        title: data.title,
        slug: data.slug || undefined,
        excerpt: data.excerpt || seoDescriptionFallback,
        content: trimmedContent,
        coverImage: uploadedCoverUrl || blog?.coverImage,
        tags,
        category: data.category,
        status: data.status,
        featured: data.featured,
        seoTitle: data.seoTitle || data.title,
        seoDescription: data.seoDescription || seoDescriptionFallback,
        canonicalUrl: data.canonicalUrl || undefined,
      };

      await api.put(`/blogs/${id}`, blogData);
      toast.dismiss(toastId);
      toast.success('Blog updated successfully!');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      navigate('/dashboard/stories');
    } catch (error) {
      if (toastId) toast.dismiss(toastId);

      const axiosError = error as AxiosError<{ message?: string; errors?: Array<{ message?: string }> }>;
      const errorMessage = axiosError.response?.data?.message || 'Failed to update blog. Please try again.';
      toast.error(errorMessage);

      if (axiosError.response?.data?.errors) {
        axiosError.response.data.errors.forEach((err) => {
          if (err.message) {
            toast.error(err.message);
          }
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete story',
      message: 'Are you sure you want to delete this story? This action cannot be undone.',
      confirmLabel: 'Delete story',
      tone: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      const toastId = toast.loading('Deleting blog...');
      await api.delete(`/blogs/${id}`);
      toast.dismiss(toastId);
      toast.success('Blog deleted successfully');
      navigate('/dashboard/stories');
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      toast.error(axiosError.response?.data?.message || 'Failed to delete blog');
    }
  };

  const seoDescriptionFallback = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading blog...</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-gray-600">Blog not found</p>
        </div>
      </div>
    );
  }

  return (
    <main className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
        <div className="flex items-start justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles className="h-4 w-4" />
              Refine your story
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950">Edit and republish</h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              Update the story body, polish metadata, and keep this post aligned with the Cartora publishing standard.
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
              {...register('title', {
                required: 'Title is required',
                maxLength: {
                  value: MAX_TITLE_LENGTH,
                  message: `Title cannot exceed ${MAX_TITLE_LENGTH} characters`
                }
              })}
              type="text"
              placeholder="Enter your title"
              className="w-full border-none bg-transparent text-4xl font-semibold tracking-tight text-slate-950 outline-none placeholder:text-slate-400"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
          <ReactQuill
            theme="snow"
            value={content}
            onChange={handleEditorChange}
            modules={QuillModules}
            formats={QuillFormats}
            placeholder="Write your story here..."
            className="h-[400px] mb-12"
          />
          <div className="flex justify-between items-center px-4 py-2 text-sm text-gray-500 border-t">
            <div className="flex items-center gap-4">
              <span>{charCount} characters</span>
              <span>{wordCount} words</span>
              <span>{readingTime} min read</span>
            </div>
          </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex h-12 items-center rounded-2xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Archive story
            </button>

            <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex h-12 items-center rounded-2xl border border-gray-300 px-5 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex h-12 items-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 ${
                isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Update story
                </>
              )}
            </button>
            </div>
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
                {...register('tags', {
                  required: 'At least one tag is required',
                  validate: value => 
                    value.split(',').filter(tag => tag.trim()).length <= MAX_TAGS ||
                    `Maximum ${MAX_TAGS} tags are allowed`
                })}
                type="text"
                placeholder="react, nodejs, engineering"
                className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400"
              />
              {errors.tags && (
                <p className="mt-1 text-sm text-red-600">{errors.tags.message}</p>
              )}
            </div>
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700">
              <input type="checkbox" {...register('featured')} className="rounded border-slate-300 text-blue-600 focus:ring-blue-600" />
              Mark as featured candidate
            </label>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <h2 className="text-xl font-semibold text-slate-950">Cover image</h2>
          <div className="mt-5 relative">
            <input
              {...register('coverImage', {
                required: false
              })}
              type="file"
              accept="image/*"
              onChange={handleCoverImageChange}
              className="hidden"
              id="cover-image"
            />
            <label
              htmlFor="cover-image"
              className={`cursor-pointer block w-full aspect-video rounded-[28px] border-2 border-dashed transition-colors ${
                errors.coverImage ? 'border-red-500' : 'border-slate-300 hover:border-blue-400'
              }`}
            >
              {coverImagePreview ? (
                <div className="relative group h-full">
                  <img
                    src={coverImagePreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover rounded-[28px]"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[28px]">
                    <p className="text-white">Change Cover Image</p>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500">
                  <ImageIcon className="w-12 h-12 mb-4" />
                  <p>Click to upload cover image</p>
                  <p className="text-sm">JPEG, PNG, WebP up to 5MB</p>
                </div>
              )}
            </label>
            {uploadError && (
              <p className="mt-1 text-sm text-red-600">{uploadError}</p>
            )}
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
          <h2 className="text-xl font-semibold text-slate-950">SEO basics</h2>
          <div className="mt-5 space-y-4">
            <input {...register('seoTitle')} placeholder={blog.title || 'SEO title'} className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
            <textarea {...register('seoDescription')} placeholder={seoDescriptionFallback || 'SEO description'} rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-400" />
            <input {...register('canonicalUrl')} placeholder="Canonical URL" className="h-12 w-full rounded-2xl border border-slate-200 px-4 outline-none transition focus:border-blue-400" />
          </div>
        </div>
      </aside>
    </main>
  );
}
