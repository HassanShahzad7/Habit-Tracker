export default function TodayLoading() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* Greeting skeleton */}
      <div className="space-y-1">
        <div className="h-4 w-24 animate-pulse bg-muted rounded-full" />
        <div className="h-7 w-52 animate-pulse bg-muted rounded-full" />
      </div>

      {/* Weekly calendar skeleton */}
      <div className="flex justify-between gap-1 px-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="h-14 w-10 animate-pulse bg-muted rounded-xl"
          />
        ))}
      </div>

      {/* Progress card skeleton */}
      <div className="h-24 w-full animate-pulse bg-muted rounded-2xl" />

      {/* Section header skeleton */}
      <div className="h-6 w-36 animate-pulse bg-muted rounded-full" />

      {/* Habit card skeletons */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="h-16 w-full animate-pulse bg-muted rounded-2xl"
        />
      ))}
    </div>
  );
}
