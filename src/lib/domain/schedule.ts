/**
 * Schedule resolution — given a habit's schedule versions and a date,
 * determine whether the habit is scheduled on that date.
 *
 * Key invariants:
 * - Only one schedule version is active on any date (non-overlapping ranges).
 * - `effective_until` is null for the current/open version.
 * - Dates before `habit.start_date` or after `habit.end_date` are never scheduled.
 * - Archived habits (archived_at != null) are not scheduled for dates after archival.
 */
import type { HabitScheduleVersion } from "@/types/database";
import { dayOfWeek, isBefore_, isAfter_ } from "./dates";

/**
 * Returns the schedule version that was active on a given ISO date,
 * or null if none applies.
 */
export function getScheduleVersionForDate(
  versions: Pick<
    HabitScheduleVersion,
    "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
  >[],
  isoDate: string,
): (typeof versions)[number] | null {
  for (const v of versions) {
    const afterOrOnFrom = !isBefore_(isoDate, v.effective_from);
    const beforeOrOnUntil =
      v.effective_until === null || !isAfter_(isoDate, v.effective_until);
    if (afterOrOnFrom && beforeOrOnUntil) return v;
  }
  return null;
}

/**
 * Returns true if a given schedule version means the habit is scheduled on
 * the given date.
 *
 * - daily → always
 * - specific_days → only if the day-of-week is in the array
 * - times_per_week → any day (the entire week is considered "in scope")
 */
export function isScheduledByVersion(
  version: Pick<
    HabitScheduleVersion,
    "frequency_type" | "specific_days" | "times_per_week"
  >,
  isoDate: string,
): boolean {
  if (version.frequency_type === "daily") return true;
  if (version.frequency_type === "specific_days") {
    return version.specific_days.includes(dayOfWeek(isoDate));
  }
  if (version.frequency_type === "times_per_week") return true;
  return false;
}

/**
 * Primary entry point: is a habit scheduled on a given date?
 *
 * @param habit   Partial habit row with start/end/archive dates
 * @param versions All schedule versions for the habit
 * @param isoDate ISO date string to test
 */
export function isHabitScheduledOnDate(
  habit: {
    start_date: string;
    end_date: string | null;
    archived_at: string | null;
  },
  versions: Pick<
    HabitScheduleVersion,
    "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
  >[],
  isoDate: string,
): boolean {
  // Before the habit's start date
  if (isBefore_(isoDate, habit.start_date)) return false;

  // After the habit's end date
  if (habit.end_date && isAfter_(isoDate, habit.end_date)) return false;

  // After the habit was archived
  if (habit.archived_at) {
    const archivedDate = habit.archived_at.slice(0, 10); // extract date part
    if (!isBefore_(isoDate, archivedDate)) return false;
  }

  const version = getScheduleVersionForDate(versions, isoDate);
  if (!version) return false;

  return isScheduledByVersion(version, isoDate);
}

/**
 * Returns all ISO dates between startDate and endDate (inclusive) on which
 * the habit was scheduled.
 */
export function scheduledDatesInRange(
  habit: Parameters<typeof isHabitScheduledOnDate>[0],
  versions: Parameters<typeof isHabitScheduledOnDate>[1],
  startDate: string,
  endDate: string,
): string[] {
  const results: string[] = [];
  let current = startDate;
  while (!isAfter_(current, endDate)) {
    if (isHabitScheduledOnDate(habit, versions, current)) {
      results.push(current);
    }
    // advance one day
    const d = new Date(current + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    current = d.toISOString().slice(0, 10);
  }
  return results;
}
