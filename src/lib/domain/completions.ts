/**
 * Completion rate calculations.
 *
 * Rules (from PRD §10):
 * - Only scheduled days count toward completion rates.
 * - Unscheduled days are ignored (don't drag down rates).
 * - For times_per_week habits: rate = (weeks meeting target) / (total weeks in period).
 * - Future dates are excluded.
 * - A "partial" quantitative completion still counts for the log but only
 *   "fully completed" (value >= target) counts for streak/rate purposes.
 */
import type { HabitScheduleVersion, HabitLog } from "@/types/database";
import { isHabitScheduledOnDate, getScheduleVersionForDate } from "./schedule";
import { weekKey, isAfter_ } from "./dates";
import type { CompletionRate } from "@/types";

type HabitForRate = {
  start_date: string;
  end_date: string | null;
  archived_at: string | null;
};

type VersionForRate = Pick<
  HabitScheduleVersion,
  "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
>;

type LogForRate = Pick<HabitLog, "logged_date" | "completed" | "value">;

function isLogFullyCompleted(log: LogForRate, targetValue: number | null): boolean {
  if (log.completed) return true;
  if (targetValue !== null && log.value !== null && log.value >= targetValue) {
    return true;
  }
  return false;
}

/**
 * Calculates the completion rate for a habit over a date range.
 * Excludes future dates.
 *
 * For daily/specific_days habits: (completed scheduled days) / (total scheduled days).
 * For times_per_week habits: (weeks where target met) / (total applicable weeks).
 */
export function calculateCompletionRate(
  habit: HabitForRate,
  versions: VersionForRate[],
  logs: LogForRate[],
  startDate: string,
  endDate: string,
  today: string,
  weekStartDay: 0 | 1 = 1,
  targetValue: number | null = null,
): CompletionRate {
  // Cap endDate to today
  const effectiveEnd = isAfter_(endDate, today) ? today : endDate;
  if (isAfter_(startDate, effectiveEnd)) {
    return { completed: 0, scheduled: 0, rate: 0 };
  }

  const logMap = new Map<string, LogForRate>();
  for (const log of logs) {
    logMap.set(log.logged_date, log);
  }

  // Check if the habit is primarily times_per_week in this period
  // We use the version at startDate to determine approach
  const representativeVersion = getScheduleVersionForDate(versions, startDate) ??
    getScheduleVersionForDate(versions, effectiveEnd);

  if (representativeVersion?.frequency_type === "times_per_week") {
    return calculateWeeklyCompletionRate(
      habit,
      versions,
      logs,
      startDate,
      effectiveEnd,
      today,
      weekStartDay,
      targetValue,
    );
  }

  // daily / specific_days path
  let scheduled = 0;
  let completed = 0;

  let current = startDate;
  while (!isAfter_(current, effectiveEnd)) {
    if (isHabitScheduledOnDate(habit, versions, current)) {
      scheduled++;
      const log = logMap.get(current);
      if (log && isLogFullyCompleted(log, targetValue)) {
        completed++;
      }
    }
    const d = new Date(current + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    current = d.toISOString().slice(0, 10);
  }

  return {
    completed,
    scheduled,
    rate: scheduled > 0 ? completed / scheduled : 0,
  };
}

function calculateWeeklyCompletionRate(
  habit: HabitForRate,
  versions: VersionForRate[],
  logs: LogForRate[],
  startDate: string,
  endDate: string,
  today: string,
  weekStartDay: 0 | 1,
  targetValue: number | null,
): CompletionRate {
  // Group completed logs by week
  const weekCompletions = new Map<string, number>();
  const weekTargets = new Map<string, number>();

  let current = startDate;
  while (!isAfter_(current, endDate)) {
    if (isHabitScheduledOnDate(habit, versions, current)) {
      const version = getScheduleVersionForDate(versions, current);
      if (version?.frequency_type === "times_per_week") {
        const wk = weekKey(current, weekStartDay);
        const target = version.times_per_week ?? 1;
        if (!weekTargets.has(wk)) weekTargets.set(wk, target);
      }
    }
    const d = new Date(current + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    current = d.toISOString().slice(0, 10);
  }

  for (const log of logs) {
    if (isAfter_(log.logged_date, endDate)) continue;
    if (isAfter_(log.logged_date, today)) continue;
    if (!isHabitScheduledOnDate(habit, versions, log.logged_date)) continue;
    const wk = weekKey(log.logged_date, weekStartDay);
    if (!weekTargets.has(wk)) continue;
    if (isLogFullyCompleted(log, targetValue)) {
      weekCompletions.set(wk, (weekCompletions.get(wk) ?? 0) + 1);
    }
  }

  const totalWeeks = weekTargets.size;
  let metWeeks = 0;
  for (const [wk, target] of weekTargets) {
    if ((weekCompletions.get(wk) ?? 0) >= target) metWeeks++;
  }

  return {
    completed: metWeeks,
    scheduled: totalWeeks,
    rate: totalWeeks > 0 ? metWeeks / totalWeeks : 0,
  };
}

/**
 * Returns the daily completion rate for a list of habits on a single date.
 * Used for the dashboard's "2 of 5 habits completed" indicator.
 */
export function dailySummary(
  habitsWithLogs: Array<{
    habit: HabitForRate;
    versions: VersionForRate[];
    log: LogForRate | null;
    targetValue: number | null;
  }>,
  date: string,
): { completed: number; scheduled: number; percentage: number } {
  let scheduled = 0;
  let completed = 0;

  for (const { habit, versions, log, targetValue } of habitsWithLogs) {
    if (!isHabitScheduledOnDate(habit, versions, date)) continue;
    scheduled++;
    if (log && isLogFullyCompleted(log, targetValue)) completed++;
  }

  return {
    completed,
    scheduled,
    percentage: scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0,
  };
}
