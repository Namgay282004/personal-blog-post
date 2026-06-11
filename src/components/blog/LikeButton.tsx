'use client';

import { useState, useEffect, useTransition } from 'react';
import { Heart } from 'lucide-react';
import { useUser, SignInButton } from '@clerk/nextjs';

export default function LikeButton({ postId }: { postId: string }) {
  const { isSignedIn } = useUser();
  const [liked,    setLiked]    = useState(false);
  const [count,    setCount]    = useState(0);
  const [loading,  setLoading]  = useState(true);
  const [pending,  startTransition] = useTransition();

  useEffect(() => {
    fetch(`/api/likes?post_id=${postId}`)
      .then((r) => r.json())
      .then((d) => {
        setCount(d.count   ?? 0);
        setLiked(d.userLiked ?? false);
        setLoading(false);
      });
  }, [postId]);

  async function toggle() {
    if (!isSignedIn || pending) return;

    // Optimistic update
    const wasLiked = liked;
    setLiked(!wasLiked);
    setCount((c) => c + (wasLiked ? -1 : 1));

    startTransition(async () => {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId }),
      });
      if (!res.ok) {
        // Revert on failure
        setLiked(wasLiked);
        setCount((c) => c + (wasLiked ? 1 : -1));
      } else {
        const data = await res.json();
        setLiked(data.liked);
      }
    });
  }

  if (loading) {
    return <div className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />;
  }

  const button = (
    <button
      onClick={toggle}
      disabled={pending}
      className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
        liked
          ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400'
          : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-rose-200 dark:hover:border-rose-800 hover:text-rose-500'
      } disabled:opacity-60`}
      aria-label={liked ? 'Unlike post' : 'Like post'}
    >
      <Heart
        size={16}
        fill={liked ? 'currentColor' : 'none'}
        className={`transition-transform ${pending ? 'scale-90' : liked ? 'scale-110' : 'scale-100'}`}
      />
      <span>{count}</span>
      <span className="hidden sm:inline">{count === 1 ? 'like' : 'likes'}</span>
    </button>
  );

  if (!isSignedIn) {
    return (
      <SignInButton mode="modal">
        <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-rose-200 dark:hover:border-rose-800 hover:text-rose-500 text-sm font-medium transition-all">
          <Heart size={16} />
          <span>{count}</span>
          <span className="hidden sm:inline">{count === 1 ? 'like' : 'likes'}</span>
        </button>
      </SignInButton>
    );
  }

  return button;
}
