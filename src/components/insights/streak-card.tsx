import { cn } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/constants";
import type { StreakInfo, CompletionRate } from "@/types";

interface StreakCardProps {
  habitName: string;
  habitIcon: string;
  habitColor: string;
  habitCategory: string;
  streak: StreakInfo;
  completionRate: CompletionRate;
}

function MiniBar({ rate }: { rate: number }) {
  const pct = Math.round(rate * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground w-8 text-right">{pct}%</span>
    </div>
  );
}

export function StreakCard({
  habitName,
  habitIcon,
  habitColor,
  habitCategory,
  streak,
  completionRate,
}: StreakCardProps) {
  const categoryMeta = CATEGORY_META[habitCategory] ?? CATEGORY_META.custom;

  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
          style={{ backgroundColor: `color-mix(in srgb, ${habitColor} 15%, transparent)` }}
          aria-hidden="true"
        >
          {habitIcon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium text-sm text-foreground truncate">{habitName}</p>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium",
                categoryMeta.bgClass,
                categoryMeta.textClass,
              )}
            >
              {categoryMeta.label}
            </span>
          </div>

          {/* Streak badges */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1 text-xs">
              <span aria-hidden="true">🔥</span>
              <span className="font-semibold tabular-nums">{streak.current}</span>
              <span className="text-muted-foreground">day streak</span>
            </div>
            {streak.longest > 0 && (
              <div className="text-xs text-muted-foreground">
                Best: {streak.longest}d
              </div>
            )}
          </div>

          {/* Completion rate bar */}
          <div className="mt-2">
            <p className="text-xs text-muted-foreground mb-1">30-day completion</p>
            <MiniBar rate={completionRate.rate} />
          </div>
        </div>
      </div>
    </div>
  );
}
