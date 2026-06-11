import Link from 'next/link';
import PostEditor from '@/components/admin/PostEditor';
import { ArrowLeft } from 'lucide-react';

export const metadata = { title: 'New Post' };

export default function NewPostPage() {
  return (
    <div>
      <Link
        href="/admin/posts"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors mb-6 group"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
        All Posts
      </Link>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
          {'// Create'}
        </p>
        <h1 className="font-serif text-3xl font-bold text-foreground">New Post</h1>
      </div>
      <PostEditor />
    </div>
  );
}
