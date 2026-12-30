import { cn } from "@/lib/utils";

interface CompletionBar {
  label: string;
  rate: number; // 0-1
  completed: number;
  scheduled: number;
}

interface CompletionChartProps {
  bars: CompletionBar[];
  title?: string;
}

export function CompletionChart({ bars, title = "Completion by habit" }: CompletionChartProps) {
  if (bars.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-foreground mb-4">{title}</h2>
      <div className="space-y-3">
        {bars.map((bar, i) => {
          const pct = Math.round(bar.rate * 100);
          return (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground font-medium truncate max-w-[70%]">{bar.label}</span>
                <span className="tabular-nums text-muted-foreground">{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    pct >= 80 ? "bg-primary" : pct >= 50 ? "bg-primary/70" : "bg-primary/40",
                  )}
                  style={{ width: `${pct}%` }}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${bar.label}: ${pct}% completion`}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {bar.completed}/{bar.scheduled} scheduled days
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
