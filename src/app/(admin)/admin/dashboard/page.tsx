import { createAdminClient } from '@/lib/supabase/admin';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin Dashboard' };

export default async function DashboardPage() {
  const supabase = createAdminClient();

  const [
    { count: totalPosts },
    { count: publishedPosts },
    { count: totalComments },
    { count: totalLikes },
  ] = await Promise.all([
    supabase.from('posts').select('*',    { count: 'exact', head: true }),
    supabase.from('posts').select('*',    { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('likes').select('*',    { count: 'exact', head: true }),
  ]);

  const { data: recentPosts } = await supabase
    .from('posts')
    .select('id, title, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  const stats = [
    { label: 'Total Posts',    value: totalPosts     ?? 0, dot: 'bg-amber-500' },
    { label: 'Published',      value: publishedPosts  ?? 0, dot: 'bg-emerald-500' },
    { label: 'Drafts',         value: (totalPosts ?? 0) - (publishedPosts ?? 0), dot: 'bg-stone-400' },
    { label: 'Comments',       value: totalComments   ?? 0, dot: 'bg-sky-500' },
    { label: 'Likes',          value: totalLikes      ?? 0, dot: 'bg-rose-500' },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
          {'// Overview'}
        </p>
        <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-card rounded-2xl p-5 border border-border">
            <div className={`w-2.5 h-2.5 rounded-full ${s.dot} mb-3`} />
            <p className="font-serif text-3xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent posts */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground text-sm">Recent Posts</h2>
        </div>
        <ul className="divide-y divide-border">
          {recentPosts?.map((post) => (
            <li key={post.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span className="font-medium text-foreground truncate max-w-xs">
                {post.title}
              </span>
              <span
                className={`ml-3 flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                  post.status === 'published'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                    : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                }`}
              >
                {post.status}
              </span>
            </li>
          ))}
          {(!recentPosts || recentPosts.length === 0) && (
            <li className="px-5 py-8 text-center text-sm text-muted">No posts yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
