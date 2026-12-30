interface StatCardProps {
  label: string;
  value: string | number;
  suffix?: string;
}

function StatCard({ label, value, suffix }: StatCardProps) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <p className="text-3xl font-bold text-foreground tabular-nums">
        {value}
        {suffix && <span className="text-lg font-semibold text-muted-foreground ml-0.5">{suffix}</span>}
      </p>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

interface StatsGridProps {
  currentStreak: number;
  longestStreak: number;
  avgCompletionRate: number; // 0–100
  totalHabits: number;
}

export function StatsGrid({
  currentStreak,
  longestStreak,
  avgCompletionRate,
  totalHabits,
}: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard label="Current streak" value={currentStreak} suffix="d" />
      <StatCard label="Longest streak" value={longestStreak} suffix="d" />
      <StatCard label="30-day completion" value={avgCompletionRate} suffix="%" />
      <StatCard label="Habits tracked" value={totalHabits} />
    </div>
  );
}
