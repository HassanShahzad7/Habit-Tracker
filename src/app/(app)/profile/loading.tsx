export default function ProfileLoading() {
  return (
    <div className="px-4 py-8 max-w-2xl mx-auto">
      {/* Page header skeleton */}
      <div className="h-8 w-32 rounded-lg bg-muted animate-pulse mb-8" />

      {/* Avatar section skeleton */}
      <div className="flex items-center gap-4 mb-8 p-5 rounded-2xl border border-border bg-card">
        <div className="w-16 h-16 rounded-full bg-muted animate-pulse shrink-0" />
        <div className="space-y-2 min-w-0 flex-1">
          <div className="h-4 w-40 rounded bg-muted animate-pulse" />
          <div className="h-3 w-56 rounded bg-muted animate-pulse" />
          <div className="h-3 w-20 rounded bg-muted animate-pulse" />
        </div>
      </div>

      {/* Form fields skeleton */}
      <div className="space-y-6">
        {/* Display name */}
        <div className="space-y-1">
          <div className="h-4 w-28 rounded bg-muted animate-pulse" />
          <div className="h-9 w-full rounded-lg bg-muted animate-pulse" />
        </div>

        {/* Timezone */}
        <div className="space-y-1">
          <div className="h-4 w-20 rounded bg-muted animate-pulse" />
          <div className="h-9 w-full rounded-lg bg-muted animate-pulse" />
        </div>

        {/* Week start day */}
        <div className="space-y-1">
          <div className="h-4 w-32 rounded bg-muted animate-pulse" />
          <div className="h-9 w-full rounded-lg bg-muted animate-pulse" />
        </div>

        {/* Theme cards */}
        <div className="space-y-2">
          <div className="h-4 w-14 rounded bg-muted animate-pulse" />
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-xl bg-muted animate-pulse"
              />
            ))}
          </div>
        </div>

        {/* Save button */}
        <div className="h-9 w-28 rounded-lg bg-muted animate-pulse" />
      </div>

      {/* Danger zone skeleton */}
      <div className="mt-10 pt-6 border-t border-border space-y-2">
        <div className="h-4 w-24 rounded bg-muted animate-pulse" />
        <div className="h-4 w-72 rounded bg-muted animate-pulse" />
        <div className="h-9 w-36 rounded-lg bg-muted animate-pulse mt-2" />
      </div>
    </div>
  );
}
