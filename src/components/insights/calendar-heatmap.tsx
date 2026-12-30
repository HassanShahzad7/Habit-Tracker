"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface HeatmapDay {
  date: string;
  count: number;
}

interface CalendarHeatmapProps {
  data: HeatmapDay[];
}

function getCellClass(count: number): string {
  if (count === 0) return "bg-muted";
  if (count <= 2) return "bg-primary/30";
  if (count <= 4) return "bg-primary/60";
  return "bg-primary";
}

function formatTooltip(date: string, count: number): string {
  const d = new Date(date + "T00:00:00Z");
  const label = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  if (count === 0) return `${label} — no habits completed`;
  return `${label} — ${count} habit${count === 1 ? "" : "s"} completed`;
}

function getMonthLabel(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

export function CalendarHeatmap({ data }: CalendarHeatmapProps) {
  const { weeks, monthLabels } = useMemo(() => {
    // Build a map for quick lookup
    const dataMap = new Map<string, number>();
    for (const d of data) {
      dataMap.set(d.date, d.count);
    }

    if (data.length === 0) {
      return { weeks: [], monthLabels: [] };
    }

    // Find date range
    const sortedDates = [...data].map((d) => d.date).sort();
    const startDate = sortedDates[0];
    const endDate = sortedDates[sortedDates.length - 1];

    // Find the Sunday before (or on) startDate to align the grid
    const start = new Date(startDate + "T00:00:00Z");
    const dayOfWeek = start.getUTCDay(); // 0=Sun
    start.setUTCDate(start.getUTCDate() - dayOfWeek); // Rewind to Sunday

    const end = new Date(endDate + "T00:00:00Z");

    // Build all weeks
    const weeksArray: Array<Array<{ date: string; count: number; inRange: boolean }>> = [];
    const monthLabelsArr: Array<{ label: string; colIndex: number }> = [];
    const seenMonths = new Set<string>();

    const current = new Date(start);
    let weekIndex = 0;
    while (current <= end || (weeksArray.length > 0 && weeksArray[weeksArray.length - 1].length < 7)) {
      if (weekIndex >= weeksArray.length) {
        weeksArray.push([]);
      }
      const isoDate = current.toISOString().slice(0, 10);
      const inRange = isoDate >= startDate && isoDate <= endDate;
      const count = inRange ? (dataMap.get(isoDate) ?? 0) : 0;

      weeksArray[weekIndex].push({ date: isoDate, count, inRange });

      // Track month labels (show at the start of each new month within range)
      if (inRange) {
        const monthKey = getMonthLabel(isoDate);
        const dayOfMonth = current.getUTCDate();
        if (dayOfMonth <= 7 && !seenMonths.has(monthKey)) {
          seenMonths.add(monthKey);
          monthLabelsArr.push({ label: monthKey, colIndex: weekIndex });
        }
      }

      current.setUTCDate(current.getUTCDate() + 1);
      if (weeksArray[weekIndex].length === 7) {
        weekIndex++;
      }
    }

    // Pad the last week to 7 if needed
    if (weeksArray.length > 0) {
      const lastWeek = weeksArray[weeksArray.length - 1];
      while (lastWeek.length < 7) {
        const isoDate = current.toISOString().slice(0, 10);
        lastWeek.push({ date: isoDate, count: 0, inRange: false });
        current.setUTCDate(current.getUTCDate() + 1);
      }
    }

    return { weeks: weeksArray, monthLabels: monthLabelsArr };
  }, [data]);

  if (weeks.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="text-sm text-muted-foreground">No activity data yet.</p>
      </div>
    );
  }

  const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <h2 className="text-sm font-semibold text-foreground mb-3">Activity — last 90 days</h2>

      <div className="overflow-x-auto">
        {/* Month labels row */}
        <div className="flex gap-1 mb-1 ml-6">
          {weeks.map((_, colIdx) => {
            const monthLabel = monthLabels.find((m) => m.colIndex === colIdx);
            return (
              <div key={colIdx} className="w-4 shrink-0 text-xs text-muted-foreground">
                {monthLabel?.label ?? ""}
              </div>
            );
          })}
        </div>

        {/* Grid: day labels + cells */}
        <div className="flex gap-1">
          {/* Day-of-week labels (M, W, F only to avoid crowding) */}
          <div className="flex flex-col gap-1 mr-1">
            {DAY_LABELS.map((label, i) => (
              <div key={i} className="w-4 h-4 text-xs text-muted-foreground flex items-center justify-center">
                {i === 1 || i === 3 || i === 5 ? label : ""}
              </div>
            ))}
          </div>

          {/* Week columns */}
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-1">
              {week.map((day, dayIdx) => (
                <div
                  key={dayIdx}
                  title={day.inRange ? formatTooltip(day.date, day.count) : undefined}
                  className={cn(
                    "w-4 h-4 rounded-sm transition-opacity",
                    day.inRange ? getCellClass(day.count) : "opacity-0",
                  )}
                  aria-label={day.inRange ? formatTooltip(day.date, day.count) : undefined}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
        <span>Less</span>
        {[0, 1, 3, 5, 7].map((n) => (
          <div key={n} className={cn("w-3 h-3 rounded-sm", getCellClass(n))} aria-hidden="true" />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
