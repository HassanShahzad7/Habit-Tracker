export default function InsightsLoading() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6 animate-pulse">
      {/* Title */}
      <div className="h-7 w-24 bg-muted rounded-lg" />

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4 space-y-2">
            <div className="h-8 w-16 bg-muted rounded" />
            <div className="h-3 w-24 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="h-4 w-40 bg-muted rounded mb-3" />
        <div className="h-28 bg-muted rounded-lg" />
      </div>

      {/* Completion chart */}
      <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
        <div className="h-4 w-48 bg-muted rounded mb-2" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-1">
            <div className="flex justify-between">
              <div className="h-3 w-32 bg-muted rounded" />
              <div className="h-3 w-8 bg-muted rounded" />
            </div>
            <div className="h-2 w-full bg-muted rounded-full" />
          </div>
        ))}
      </div>

      {/* Habit breakdown */}
      <div>
        <div className="h-4 w-36 bg-muted rounded mb-3" />
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-4 flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 bg-muted rounded" />
                <div className="h-3 w-24 bg-muted rounded" />
                <div className="h-2 w-full bg-muted rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
