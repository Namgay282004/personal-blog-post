export default function BlogFeedLoading() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl animate-pulse">
      <div className="h-9 bg-slate-200 dark:bg-slate-700 rounded w-28 mb-2" />
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-56 mb-10" />
      <div className="grid gap-6 sm:grid-cols-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="h-44 bg-slate-200 dark:bg-slate-700" />
            <div className="p-5 space-y-3">
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16" />
              <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-4/5" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
