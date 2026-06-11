import { createClient } from '@/lib/supabase/server';
import PostCard from '@/components/blog/PostCard';
import type { Metadata } from 'next';
import type { Post } from '@/types';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'All posts — tutorials, thoughts, and notes from Namgay.',
};

export default async function BlogFeedPage() {
  const supabase = createClient();
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, excerpt, cover_image_url, created_at, tags, status')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  return (
    <div className="container mx-auto px-4 py-14 max-w-4xl">
      {/* Header */}
      <div className="mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-2">
          {'// All transmissions'}
        </p>
        <h1 className="font-serif text-4xl font-bold text-foreground mb-3">Blog</h1>
        <p className="text-muted max-w-lg">
          Thoughts, tutorials, and deep dives into web development and the tools I love.
        </p>
        <div className="mt-4 h-px bg-gradient-to-r from-amber-400/60 via-amber-200/30 to-transparent dark:from-amber-600/40 dark:via-amber-900/20" />
      </div>

      {posts && posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {(posts as unknown as Post[]).map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted">
          No posts yet — check back soon.
        </div>
      )}
    </div>
  );
}
