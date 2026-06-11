'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background text-foreground">
      <p className="font-serif text-7xl font-bold text-amber-500/30 dark:text-amber-400/20 mb-2 select-none">!</p>
      <h1 className="font-serif text-2xl font-bold text-foreground mb-2">Something went wrong</h1>
      <p className="text-muted mb-8 text-center max-w-sm text-sm">
        An unexpected error occurred. Please try again or go back home.
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          Try again
        </button>
        <Link
          href="/"
          className="border border-border hover:bg-stone-100 dark:hover:bg-stone-800/40 px-6 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-foreground transition-colors"
        >
          ← Home
        </Link>
      </div>
    </div>
  );
}
