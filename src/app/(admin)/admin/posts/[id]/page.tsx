import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import PostEditor from '@/components/admin/PostEditor';
import { ArrowLeft } from 'lucide-react';

type Props = { params: { id: string } };

export const metadata = { title: 'Edit Post' };

export default async function EditPostPage({ params }: Props) {
  const supabase = createClient();
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!post) notFound();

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
          {'// Editing'}
        </p>
        <h1 className="font-serif text-3xl font-bold text-foreground truncate max-w-2xl">
          {post.title}
        </h1>
      </div>
      <PostEditor initialData={post} />
    </div>
  );
}
