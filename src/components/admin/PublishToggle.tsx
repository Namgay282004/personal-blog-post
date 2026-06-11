'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { PostStatus } from '@/types';

export default function PublishToggle({
  postId,
  currentStatus,
}: {
  postId: string;
  currentStatus: PostStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<PostStatus>(currentStatus);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const next: PostStatus = status === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/posts/${postId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      setStatus(next);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer ${
        status === 'published'
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-200'
          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-200'
      }`}
    >
      {status}
    </button>
  );
}
