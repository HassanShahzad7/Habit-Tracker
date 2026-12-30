/**
 * Streak calculations.
 *
 * Rules (from PRD §10):
 * - A streak counts consecutive SCHEDULED days (or weeks for times_per_week) with completion.
 * - Unscheduled days do NOT break a streak.
 * - For times_per_week habits: a streak is consecutive weeks where the weekly
 *   target was met. A partially-completed week is not a streak continuation.
 * - Future dates are never counted.
 * - Today's incomplete entry does NOT break the streak (the day isn't over).
 */
import type { HabitScheduleVersion, HabitLog } from "@/types/database";
import { isHabitScheduledOnDate, getScheduleVersionForDate } from "./schedule";
import {
  weekKey,
  isAfter_,
} from "./dates";

type HabitForStreak = {
  start_date: string;
  end_date: string | null;
  archived_at: string | null;
};

type VersionForStreak = Pick<
  HabitScheduleVersion,
  "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
>;

type LogForStreak = Pick<HabitLog, "logged_date" | "completed" | "value">;

/**
 * Returns true if a log entry counts as "completed" for streak purposes.
 * For boolean/avoidance: completed === true.
 * For quantitative/duration: value >= target_snapshot (or completed === true).
 */
function isLogCompleted(
  log: LogForStreak,
  targetValue: number | null,
): boolean {
  if (log.completed) return true;
  if (targetValue !== null && log.value !== null && log.value >= targetValue) {
    return true;
  }
  return false;
}

/** Advance an ISO date by one day */
function advanceDay(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Calculates the current and longest streak for a habit with daily or specific_days frequency.
 *
 * Algorithm:
 * 1. Build an ordered list of scheduled dates from start_date through today.
 * 2. Walk the list forward, tracking runs of completions to find longest.
 * 3. Walk backward from the most recent scheduled past day (before today)
 *    to find the current streak.
 * Today's entry is excluded from "breaking" the streak regardless of status.
 */
export function calculateDailyStreak(
  habit: HabitForStreak,
  versions: VersionForStreak[],
  logs: LogForStreak[],
  today: string,
  targetValue: number | null = null,
): { current: number; longest: number; lastCompletedDate: string | null } {
  const logMap = new Map<string, LogForStreak>();
  for (const log of logs) {
    logMap.set(log.logged_date, log);
  }

  // Build sorted list of scheduled dates from start_date through today (inclusive)
  const scheduledDates: string[] = [];
  let cur = habit.start_date;
  while (!isAfter_(cur, today)) {
    if (isHabitScheduledOnDate(habit, versions, cur)) {
      scheduledDates.push(cur);
    }
    cur = advanceDay(cur);
  }

  if (scheduledDates.length === 0) {
    return { current: 0, longest: 0, lastCompletedDate: null };
  }

  // ── Forward pass: find longest streak ──
  // Today is included but treated as "not yet decided" — if incomplete it
  // does NOT break a run; we simply don't add it to the running count.
  let longestStreak = 0;
  let runningStreak = 0;
  let lastCompletedDate: string | null = null;

  for (const date of scheduledDates) {
    const log = logMap.get(date);
    const completed = log ? isLogCompleted(log, targetValue) : false;

    if (date === today) {
      // Today: doesn't extend or break anything yet — just check for longest
      if (completed) {
        runningStreak++;
        longestStreak = Math.max(longestStreak, runningStreak);
        lastCompletedDate = date;
      }
      // Don't reset runningStreak on incomplete today
    } else if (completed) {
      runningStreak++;
      longestStreak = Math.max(longestStreak, runningStreak);
      lastCompletedDate = date;
    } else {
      // Missed a past scheduled day — break streak
      runningStreak = 0;
    }
  }

  // ── Backward pass: find current streak ──
  // Walk backward from the last PAST scheduled date (before today).
  // A "current" streak is what has been built up to and including yesterday
  // (or whenever the last scheduled day was). Today is excluded: if today is
  // incomplete the streak from previous days still counts; if today is complete
  // it extends the streak by 1.
  let currentStreak = 0;
  for (let i = scheduledDates.length - 1; i >= 0; i--) {
    const date = scheduledDates[i];
    const log = logMap.get(date);
    const completed = log ? isLogCompleted(log, targetValue) : false;

    if (date === today) {
      // Today: include in current streak only if completed, otherwise skip (don't break)
      if (completed) currentStreak++;
      continue;
    }

    if (completed) {
      currentStreak++;
    } else {
      // Missed a past day — stop counting backward
      break;
    }
  }

  return { current: currentStreak, longest: longestStreak, lastCompletedDate };
}

/**
 * Calculates the current and longest streak for a times_per_week habit.
 * A "streak" is consecutive calendar weeks (ending before the current incomplete week)
 * where the number of completed logs >= times_per_week target.
 */
export function calculateWeeklyStreak(
  habit: HabitForStreak,
  versions: VersionForStreak[],
  logs: LogForStreak[],
  today: string,
  weekStartDay: 0 | 1,
  targetValue: number | null = null,
): { current: number; longest: number; lastCompletedDate: string | null } {
  const currentWeek = weekKey(today, weekStartDay);

  // Group completed logs by week key, only counting scheduled days
  const weekCompletions = new Map<string, number>();
  const weekTargets = new Map<string, number>();

  for (const log of logs) {
    if (isAfter_(log.logged_date, today)) continue;
    if (!isHabitScheduledOnDate(habit, versions, log.logged_date)) continue;
    const wk = weekKey(log.logged_date, weekStartDay);

    // Get times_per_week target for this date's version
    const version = getScheduleVersionForDate(versions, log.logged_date);
    if (!version || version.frequency_type !== "times_per_week") continue;
    const target = version.times_per_week ?? 1;

    weekTargets.set(wk, target);

    if (isLogCompleted(log, targetValue)) {
      weekCompletions.set(wk, (weekCompletions.get(wk) ?? 0) + 1);
    }
  }

  // Also need to register weeks that had scheduled days but no completions
  // Walk scheduled dates to find all applicable weeks
  let cur = habit.start_date;
  while (!isAfter_(cur, today)) {
    if (isHabitScheduledOnDate(habit, versions, cur)) {
      const version = getScheduleVersionForDate(versions, cur);
      if (version?.frequency_type === "times_per_week") {
        const wk = weekKey(cur, weekStartDay);
        if (!weekTargets.has(wk)) {
          weekTargets.set(wk, version.times_per_week ?? 1);
        }
      }
    }
    cur = advanceDay(cur);
  }

  // Sort week keys (they sort lexicographically as YYYY-WNN)
  const allWeeks = Array.from(weekTargets.keys()).sort();

  // Exclude the current incomplete week from streak counting
  const pastWeeks = allWeeks.filter((wk) => wk < currentWeek);

  let longestStreak = 0;
  let runningStreak = 0;
  let lastCompletedDate: string | null = null;

  for (const wk of pastWeeks) {
    const target = weekTargets.get(wk) ?? 1;
    const completed = weekCompletions.get(wk) ?? 0;
    if (completed >= target) {
      runningStreak++;
      longestStreak = Math.max(longestStreak, runningStreak);
    } else {
      runningStreak = 0;
    }
  }

  // Find last completed date
  for (const log of [...logs].sort((a, b) =>
    b.logged_date.localeCompare(a.logged_date),
  )) {
    if (isLogCompleted(log, targetValue)) {
      lastCompletedDate = log.logged_date;
      break;
    }
  }

  return { current: runningStreak, longest: longestStreak, lastCompletedDate };
}
