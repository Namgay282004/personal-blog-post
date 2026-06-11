import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Post } from '@/types';

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg hover:shadow-stone-200/60 dark:hover:shadow-stone-950/60 transition-all duration-300 hover:-translate-y-0.5">
      {/* Cover image */}
      {post.cover_image_url ? (
        <div className="overflow-hidden aspect-[16/9]">
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      ) : (
        <div className="aspect-[16/9] bg-gradient-to-br from-amber-50 to-stone-100 dark:from-stone-800 dark:to-stone-900 flex items-center justify-center">
          <span className="font-serif text-5xl font-bold text-stone-300 dark:text-stone-700 select-none">
            {post.title.charAt(0)}
          </span>
        </div>
      )}

      <div className="flex flex-col flex-1 p-5">
        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs font-medium rounded-full border border-amber-200/70 dark:border-amber-800/30"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h2 className="font-serif text-lg font-bold leading-snug mb-2 text-foreground group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-muted leading-relaxed mb-4 line-clamp-2 flex-1">
            {post.excerpt}
          </p>
        )}

        {/* Footer row */}
        <div className="flex items-center justify-between text-xs text-muted mt-auto pt-3 border-t border-border">
          <span>{formatDate(post.created_at)}</span>
          <Link
            href={`/blog/${post.slug}`}
            className="flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium hover:gap-2 transition-all"
          >
            Read <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}
