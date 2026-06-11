'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function AdminDeleteCommentButton({ commentId }: { commentId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  async function handleDelete() {
    const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
    setConfirming(false);
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1 text-xs">
        <button onClick={handleDelete} className="text-red-600 font-medium hover:underline">
          Confirm
        </button>
        <span className="text-slate-400">|</span>
        <button onClick={() => setConfirming(false)} className="text-slate-500 hover:underline">
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
      aria-label="Delete comment"
    >
      <Trash2 size={14} />
    </button>
  );
}
