import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import PostBody from '@/components/blog/PostBody';
import LikeButton from '@/components/blog/LikeButton';
import CommentSection from '@/components/blog/CommentSection';
import { formatDate } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

type Props = { params: { slug: string } };

export const revalidate = 60;

export async function generateStaticParams() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];

  const supabase = createSupabaseClient(url, key, { auth: { persistSession: false } });
  const { data } = await supabase
    .from('posts')
    .select('slug')
    .eq('status', 'published');
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();
  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt, cover_image_url')
    .eq('slug', params.slug)
    .single();

  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      images: post.cover_image_url ? [{ url: post.cover_image_url }] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt ?? undefined,
      images: post.cover_image_url ? [post.cover_image_url] : [],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const supabase = createClient();
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', params.slug)
    .eq('status', 'published')
    .single();

  if (!post) notFound();

  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      {/* Back link */}
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-8 group"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        All posts
      </Link>

      {/* Cover image */}
      {post.cover_image_url && (
        <div className="overflow-hidden rounded-2xl mb-10 shadow-md shadow-stone-200/50 dark:shadow-stone-950/50">
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="w-full h-72 object-cover"
          />
        </div>
      )}

      {/* Header */}
      <header className="mb-10">
        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag: string) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs font-medium rounded-full border border-amber-200/70 dark:border-amber-800/30"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground leading-tight mb-3">
          {post.title}
        </h1>
        <p className="text-sm text-muted">{formatDate(post.created_at)}</p>

        <div className="mt-6 h-px bg-gradient-to-r from-amber-400/60 via-amber-200/30 to-transparent dark:from-amber-600/40 dark:via-amber-900/20" />
      </header>

      {/* Markdown body */}
      <PostBody content={post.content} />

      {/* Divider */}
      <hr className="my-12 border-border" />

      {/* Likes + Comments */}
      <div className="space-y-12">
        <LikeButton postId={post.id} />
        <CommentSection postId={post.id} />
      </div>
    </article>
  );
}
