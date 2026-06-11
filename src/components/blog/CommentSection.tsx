'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser, SignInButton } from '@clerk/nextjs';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils';
import { Trash2, CornerDownRight } from 'lucide-react';
import { useRole } from '@/hooks/useRole';
import type { Comment } from '@/types';

export default function CommentSection({ postId }: { postId: string }) {
  const { isSignedIn, user } = useUser();
  const { isAdmin } = useRole();
  const [comments,   setComments]   = useState<Comment[]>([]);
  const [body,       setBody]       = useState('');
  const [replyTo,    setReplyTo]    = useState<string | null>(null);
  const [replyBody,  setReplyBody]  = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  const loadComments = useCallback(async () => {
    const res = await fetch(`/api/comments?post_id=${postId}`);
    const data: Comment[] = await res.json();
    setComments(Array.isArray(data) ? data : []);
  }, [postId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  // ── Supabase Realtime subscription ──────────────────
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`comments-${postId}`)
      .on(
        'postgres_changes',
        {
          event:  'INSERT',
          schema: 'public',
          table:  'comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          setComments((prev) => {
            const incoming = payload.new as Comment;
            if (prev.find((c) => c.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event:  'DELETE',
          schema: 'public',
          table:  'comments',
        },
        (payload) => {
          setComments((prev) => prev.filter((c) => c.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [postId]);

  async function submit(e: React.FormEvent, parentId?: string) {
    e.preventDefault();
    const content = parentId ? replyBody : body;
    if (!content.trim()) return;
    setSubmitting(true);
    setError('');

    const res = await fetch('/api/comments', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        post_id:           postId,
        content:           content.trim(),
        parent_comment_id: parentId ?? null,
      }),
    });

    if (res.ok) {
      if (parentId) { setReplyBody(''); setReplyTo(null); }
      else setBody('');
    } else {
      const d = await res.json();
      setError(d.error ?? 'Failed to post comment');
    }
    setSubmitting(false);
  }

  async function deleteComment(commentId: string) {
    const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? 'Delete failed');
    }
  }

  // Build tree structure
  const topLevel = comments.filter((c) => !c.parent_comment_id);
  const replies  = comments.filter((c) =>  c.parent_comment_id);

  return (
    <section>
      <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">
        Comments <span className="text-slate-400 font-normal">({comments.length})</span>
      </h2>

      {/* New comment form */}
      {isSignedIn ? (
        <form onSubmit={(e) => submit(e)} className="mb-10">
          <div className="flex items-start gap-3">
            {user?.imageUrl && (
              <img src={user.imageUrl} alt="" className="w-8 h-8 rounded-full flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share your thoughts…"
                rows={3}
                className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 text-sm resize-none bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
              <button
                type="submit"
                disabled={submitting || !body.trim()}
                className="mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {submitting ? 'Posting…' : 'Post comment'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-10 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500">
          <SignInButton mode="modal">
            <button className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
              Sign in
            </button>
          </SignInButton>{' '}
          to leave a comment.
        </div>
      )}

      {/* Comment list */}
      <div className="space-y-6">
        {topLevel.map((comment) => {
          const commentReplies = replies.filter((r) => r.parent_comment_id === comment.id);
          const canDelete = isSignedIn && (user?.id === comment.user_id || isAdmin);

          return (
            <div key={comment.id}>
              {/* Top-level comment */}
              <div className="flex gap-3">
                {comment.user_avatar ? (
                  <img src={comment.user_avatar} alt="" className="w-9 h-9 rounded-full flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
                    {comment.user_name[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{comment.user_name}</span>
                    <span className="text-xs text-slate-400">{formatDate(comment.created_at)}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{comment.content}</p>
                  <div className="mt-2 flex items-center gap-3">
                    {isSignedIn && (
                      <button
                        onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-500 transition-colors"
                      >
                        <CornerDownRight size={12} /> Reply
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => deleteComment(comment.id)}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    )}
                  </div>

                  {/* Inline reply form */}
                  {replyTo === comment.id && (
                    <form onSubmit={(e) => submit(e, comment.id)} className="mt-3">
                      <textarea
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder={`Reply to ${comment.user_name}…`}
                        rows={2}
                        autoFocus
                        className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm resize-none bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          type="submit"
                          disabled={submitting || !replyBody.trim()}
                          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                          {submitting ? 'Posting…' : 'Reply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setReplyTo(null); setReplyBody(''); }}
                          className="text-slate-400 hover:text-slate-600 text-xs px-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Nested replies */}
              {commentReplies.length > 0 && (
                <div className="ml-12 mt-4 space-y-4 pl-4 border-l-2 border-slate-100 dark:border-slate-700">
                  {commentReplies.map((reply) => {
                    const canDeleteReply = isSignedIn && (user?.id === reply.user_id || isAdmin);
                    return (
                      <div key={reply.id} className="flex gap-3">
                        {reply.user_avatar ? (
                          <img src={reply.user_avatar} alt="" className="w-7 h-7 rounded-full flex-shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-violet-100 dark:bg-violet-900 flex items-center justify-center text-violet-600 font-bold text-xs flex-shrink-0">
                            {reply.user_name[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{reply.user_name}</span>
                            <span className="text-xs text-slate-400">{formatDate(reply.created_at)}</span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{reply.content}</p>
                          {canDeleteReply && (
                            <button
                              onClick={() => deleteComment(reply.id)}
                              className="mt-1.5 flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {comments.length === 0 && (
        <p className="text-center text-slate-400 text-sm py-8">
          No comments yet. Be the first to share your thoughts!
        </p>
      )}
    </section>
  );
}
