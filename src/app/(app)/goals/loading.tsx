export default function GoalsLoading() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto animate-pulse">
      {/* Header skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="h-7 w-28 bg-muted rounded-lg" />
        <div className="h-9 w-24 bg-muted rounded-xl" />
      </div>

      {/* Section label */}
      <div className="h-4 w-20 bg-muted rounded mb-3" />

      {/* Goal cards */}
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4 flex items-start gap-3">
            <div className="mt-0.5 w-5 h-5 rounded-full bg-muted shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
              <div className="flex gap-2 mt-1">
                <div className="h-5 w-20 bg-muted rounded-full" />
                <div className="h-5 w-16 bg-muted rounded" />
              </div>
            </div>
            <div className="w-7 h-7 rounded-lg bg-muted shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
