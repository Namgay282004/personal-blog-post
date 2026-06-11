'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DeletePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  async function handleDelete() {
    const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
    if (res.ok) {
      router.refresh();
    }
    setConfirming(false);
  }

  if (confirming) {
    return (
      <span className="inline-flex gap-1">
        <button
          onClick={handleDelete}
          className="text-red-600 dark:text-red-400 hover:underline text-sm"
        >
          Confirm
        </button>
        <span className="text-gray-400">|</span>
        <button
          onClick={() => setConfirming(false)}
          className="text-gray-500 hover:underline text-sm"
        >
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-red-500 dark:text-red-400 hover:underline text-sm"
    >
      Delete
    </button>
  );
}
