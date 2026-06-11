'use client';

import dynamic from 'next/dynamic';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, X, Image as ImageIcon } from 'lucide-react';
import type { Post } from '@/types';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

type Props = { initialData?: Post };

export default function PostEditor({ initialData }: Props) {
  const router = useRouter();
  const isEdit = !!initialData;
  const coverFileRef = useRef<HTMLInputElement>(null);
  const inlineFileRef = useRef<HTMLInputElement>(null);

  const [title,          setTitle]          = useState(initialData?.title ?? '');
  const [slug,           setSlug]           = useState(initialData?.slug ?? '');
  const [content,        setContent]        = useState(initialData?.content ?? '');
  const [excerpt,        setExcerpt]        = useState(initialData?.excerpt ?? '');
  const [coverUrl,       setCoverUrl]       = useState(initialData?.cover_image_url ?? '');
  const [tags,           setTags]           = useState(initialData?.tags?.join(', ') ?? '');
  const [status]         = useState<'draft' | 'published'>(initialData?.status ?? 'draft');
  const [saving,         setSaving]         = useState(false);
  const [uploading,      setUploading]      = useState(false);
  const [insertingImg,   setInsertingImg]   = useState(false);
  const [error,          setError]          = useState('');

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!isEdit) {
      setSlug(
        val.toLowerCase().trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_]+/g, '-')
          .replace(/^-+|-+$/g, '')
      );
    }
  }

  async function uploadFile(file: File): Promise<string | null> {
    const form = new FormData();
    form.append('file', file);
    const res  = await fetch('/api/upload', { method: 'POST', body: form });
    const data = await res.json();
    if (res.ok) return data.url as string;
    setError(data.error ?? 'Upload failed');
    return null;
  }

  async function uploadCover(file: File) {
    setUploading(true);
    const url = await uploadFile(file);
    setUploading(false);
    if (url) setCoverUrl(url);
  }

  async function insertInlineImage(file: File) {
    setInsertingImg(true);
    const url = await uploadFile(file);
    setInsertingImg(false);
    if (url) {
      const altText = file.name.replace(/\.[^/.]+$/, '');
      setContent((prev) => prev + `\n\n![${altText}](${url})\n`);
    }
  }

  async function save(targetStatus: 'draft' | 'published') {
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }
    setSaving(true);
    setError('');

    const payload = {
      title:           title.trim(),
      slug:            slug.trim(),
      content,
      excerpt:         excerpt.trim() || null,
      cover_image_url: coverUrl.trim() || null,
      tags:            tags.split(',').map((t) => t.trim()).filter(Boolean),
      status:          targetStatus,
    };

    const url    = isEdit ? `/api/posts/${initialData!.id}` : '/api/posts';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (res.ok) {
      router.push('/admin/posts');
      router.refresh();
    } else {
      const d = await res.json();
      setError(d.error ?? 'Save failed');
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Post title"
          className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 bg-white dark:bg-slate-800 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Slug */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          Slug
        </label>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="auto-generated-from-title"
          className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Cover image */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          Cover Image
        </label>
        {coverUrl ? (
          <div className="relative inline-block">
            <img src={coverUrl} alt="Cover" className="h-40 w-auto rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
            <button
              onClick={() => setCoverUrl('')}
              className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => coverFileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-500 hover:border-amber-400 hover:text-amber-600 transition-colors disabled:opacity-50"
            >
              <ImagePlus size={16} />
              {uploading ? 'Uploading…' : 'Upload cover'}
            </button>
            <span className="text-slate-400 text-xs">or</span>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="Paste image URL"
              className="flex-1 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        )}
        <input
          ref={coverFileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadCover(file);
            e.currentTarget.value = '';
          }}
        />
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          Excerpt
        </label>
        <input
          type="text"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Short description shown in post cards"
          className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          Tags <span className="text-slate-400 font-normal">(comma-separated)</span>
        </label>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="nextjs, react, tutorial"
          className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Markdown editor */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Content <span className="text-red-500">*</span>
            <span className="ml-2 text-slate-400 font-normal">— Markdown with live preview</span>
          </label>
          {/* Insert inline image */}
          <button
            type="button"
            onClick={() => inlineFileRef.current?.click()}
            disabled={insertingImg}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-slate-500 hover:border-amber-400 hover:text-amber-600 transition-colors disabled:opacity-50"
          >
            <ImageIcon size={13} />
            {insertingImg ? 'Uploading…' : 'Insert image'}
          </button>
          <input
            ref={inlineFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) insertInlineImage(file);
              e.currentTarget.value = '';
            }}
          />
        </div>
        <p className="text-xs text-slate-400 mb-2">
          Use &quot;Insert image&quot; to upload a local file — pasting local file paths won&apos;t display in the published post.
        </p>
        <div data-color-mode="light" className="dark:hidden rounded-xl overflow-hidden border border-slate-300">
          <MDEditor value={content} onChange={(val) => setContent(val ?? '')} height={540} preview="live" />
        </div>
        <div data-color-mode="dark" className="hidden dark:block rounded-xl overflow-hidden border border-slate-600">
          <MDEditor value={content} onChange={(val) => setContent(val ?? '')} height={540} preview="live" />
        </div>
      </div>

      {error && (
        <p className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-4 py-2.5 rounded-lg">
          {error}
        </p>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={() => save('draft')}
          disabled={saving || uploading || insertingImg}
          className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving && status === 'draft' ? 'Saving…' : 'Save Draft'}
        </button>
        <button
          onClick={() => save('published')}
          disabled={saving || uploading || insertingImg}
          className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving && status === 'published' ? 'Publishing…' : 'Publish'}
        </button>
        <span className="ml-auto text-xs text-slate-400">
          Current: <span className={status === 'published' ? 'text-emerald-600' : 'text-amber-600'}>{status}</span>
        </span>
      </div>
    </div>
  );
}
