import { createAdminClient } from '@/lib/supabase/admin';
import { formatDate } from '@/lib/utils';
import AdminDeleteCommentButton from '@/components/admin/AdminDeleteCommentButton';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Manage Comments' };

export default async function AdminCommentsPage() {
  const supabase = createAdminClient();
  const { data: comments } = await supabase
    .from('comments')
    .select(`
      id, content, user_name, user_avatar, created_at, parent_comment_id,
      posts(id, title, slug)
    `)
    .order('created_at', { ascending: false });

  const topLevel = (comments ?? []).filter((c) => !c.parent_comment_id);
  const replies  = (comments ?? []).filter((c) =>  c.parent_comment_id);

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
          {'// Manage'}
        </p>
        <h1 className="font-serif text-3xl font-bold text-foreground">
          Comments{' '}
          <span className="text-muted font-normal text-xl">({comments?.length ?? 0})</span>
        </h1>
      </div>

      {comments && comments.length > 0 ? (
        <div className="space-y-3">
          {topLevel.map((comment) => {
            // @ts-expect-error joined relation
            const post = comment.posts as { id: string; title: string; slug: string } | null;
            const commentReplies = replies.filter((r) => r.parent_comment_id === comment.id);

            return (
              <div key={comment.id} className="bg-card rounded-2xl border border-border overflow-hidden">
                {/* Top-level comment */}
                <div className="flex gap-4 p-5">
                  {comment.user_avatar ? (
                    <img src={comment.user_avatar} alt={comment.user_name} className="w-9 h-9 rounded-full flex-shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold text-sm flex-shrink-0">
                      {comment.user_name[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-medium text-sm text-foreground">{comment.user_name}</span>
                        <span className="text-muted text-xs ml-2">{formatDate(comment.created_at)}</span>
                        {post && (
                          <span className="text-xs text-amber-600 dark:text-amber-400 ml-2">
                            on &quot;{post.title}&quot;
                          </span>
                        )}
                      </div>
                      <AdminDeleteCommentButton commentId={comment.id} />
                    </div>
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>

                {/* Replies */}
                {commentReplies.length > 0 && (
                  <div className="border-t border-border bg-stone-50 dark:bg-stone-900/20">
                    {commentReplies.map((reply) => (
                      <div key={reply.id} className="flex gap-4 px-5 py-4 pl-14 border-b last:border-0 border-border">
                        {reply.user_avatar ? (
                          <img src={reply.user_avatar} alt={reply.user_name} className="w-7 h-7 rounded-full flex-shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-muted font-bold text-xs flex-shrink-0">
                            {reply.user_name[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-medium text-sm text-foreground">{reply.user_name}</span>
                              <span className="text-muted text-xs ml-2">{formatDate(reply.created_at)}</span>
                            </div>
                            <AdminDeleteCommentButton commentId={reply.id} />
                          </div>
                          <p className="mt-1 text-sm text-muted">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-muted py-12 text-center text-sm">No comments yet.</p>
      )}
    </div>
  );
}
