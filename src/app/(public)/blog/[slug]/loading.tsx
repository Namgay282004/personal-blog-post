export default function PostLoading() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl animate-pulse">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-2xl mb-10" />
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3" />
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-10" />
      <div className="space-y-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-4 bg-slate-200 dark:bg-slate-700 rounded" style={{ width: `${85 + (i % 3) * 5}%` }} />
        ))}
      </div>
    </div>
  );
}
