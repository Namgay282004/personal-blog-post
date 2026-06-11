import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background text-foreground">
      <p className="font-serif text-8xl font-bold text-amber-500/20 dark:text-amber-400/10 mb-2 select-none">
        404
      </p>
      <h1 className="font-serif text-2xl font-bold text-foreground mb-2">Page not found</h1>
      <p className="text-muted mb-8 text-center max-w-sm text-sm">
        The page you&apos;re looking for doesn&apos;t exist, or a post may have been removed.
      </p>
      <Link
        href="/"
        className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
      >
        ← Back home
      </Link>
    </div>
  );
}
