import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDate } from '@/lib/utils';
import DeletePostButton from '@/components/admin/DeletePostButton';
import PublishToggle from '@/components/admin/PublishToggle';
import type { Metadata } from 'next';
import type { Post } from '@/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Manage Posts' };

export default async function AdminPostsPage() {
  const supabase = createAdminClient();
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, status, created_at')
    .order('created_at', { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
            {'// Manage'}
          </p>
          <h1 className="font-serif text-3xl font-bold text-foreground">Posts</h1>
        </div>
        <Link
          href="/admin/posts/new"
          className="bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          + New Post
        </Link>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 dark:bg-stone-900/50 text-muted text-xs uppercase tracking-wide">
            <tr>
              <th className="px-5 py-3 text-left">Title</th>
              <th className="px-5 py-3 text-left">Status</th>
              <th className="px-5 py-3 text-left hidden sm:table-cell">Created</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(posts as unknown as Post[])?.map((post) => (
              <tr key={post.id} className="hover:bg-stone-50 dark:hover:bg-stone-800/20 transition-colors">
                <td className="px-5 py-3 font-medium text-foreground max-w-xs truncate">
                  {post.title}
                </td>
                <td className="px-5 py-3">
                  <PublishToggle postId={post.id} currentStatus={post.status} />
                </td>
                <td className="px-5 py-3 text-muted hidden sm:table-cell">
                  {formatDate(post.created_at)}
                </td>
                <td className="px-5 py-3 text-right space-x-3">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="text-amber-700 dark:text-amber-400 hover:underline text-xs font-medium"
                  >
                    Edit
                  </Link>
                  <DeletePostButton postId={post.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!posts || posts.length === 0) && (
          <p className="text-center text-muted py-12 text-sm">No posts yet.</p>
        )}
      </div>
    </div>
  );
}
