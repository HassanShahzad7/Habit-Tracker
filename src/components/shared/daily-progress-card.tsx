import { ProgressRing } from "@/components/ui/progress-ring";

interface DailyProgressCardProps {
  completed: number;
  total: number;
  percentage: number;
}

export function DailyProgressCard({
  completed,
  total,
  percentage,
}: DailyProgressCardProps) {
  return (
    <div className="bg-primary text-primary-foreground rounded-2xl p-5 flex items-center justify-between">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium opacity-80">Daily Progress</span>
        <span className="text-4xl font-bold tabular-nums leading-none">
          {percentage}%
        </span>
        <span className="text-sm opacity-80 mt-1">
          {completed} of {total} habit{total !== 1 ? "s" : ""} done
        </span>
      </div>
      <ProgressRing percentage={percentage} size={72} color="white">
        <span className="text-sm font-semibold text-white">
          {completed}/{total}
        </span>
      </ProgressRing>
    </div>
  );
}
