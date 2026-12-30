/**
 * Date utilities for the habit tracker.
 *
 * Key invariant: All "logged dates" are stored as ISO date strings (YYYY-MM-DD)
 * in the user's LOCAL timezone, not UTC. The user's timezone is stored in their
 * profile and must be passed into all date calculations.
 *
 * Uses @date-fns/tz TZDate for timezone-aware operations.
 */
import {
  format,
  startOfWeek,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
  parseISO,
  isSameDay,
  isAfter,
  isBefore,
  addDays,
  differenceInCalendarDays,
  getDay,
  getWeek,
  getYear,
} from "date-fns";
import { TZDate } from "@date-fns/tz";

/**
 * Returns the current date string (YYYY-MM-DD) in the given timezone.
 * Uses TZDate to get a Date whose calendar fields reflect the local timezone.
 */
export function todayInTimezone(timezone: string): string {
  const tzDate = new TZDate(new Date(), timezone);
  return format(tzDate, "yyyy-MM-dd");
}

/** Returns a Date object from an ISO date string (parsed as midnight UTC). */
export function isoToDate(isoDate: string): Date {
  return parseISO(isoDate);
}

/** Formats a Date to ISO date string (YYYY-MM-DD). */
export function dateToIso(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** Formats a Date to ISO date string in the given timezone. */
export function dateToIsoInTimezone(date: Date, timezone: string): string {
  const tzDate = new TZDate(date, timezone);
  return format(tzDate, "yyyy-MM-dd");
}

/** Returns the ISO date string for today + offset days, in the given timezone. */
export function offsetDayInTimezone(timezone: string, offsetDays: number): string {
  const tzDate = new TZDate(new Date(), timezone);
  return format(addDays(tzDate, offsetDays), "yyyy-MM-dd");
}

/**
 * Returns an array of ISO date strings for the 7-day week containing the given date.
 * weekStartDay: 0=Sunday, 1=Monday.
 */
export function weekDatesContaining(
  isoDate: string,
  weekStartDay: 0 | 1 = 1,
): string[] {
  const date = parseISO(isoDate);
  const start = startOfWeek(date, { weekStartsOn: weekStartDay });
  return Array.from({ length: 7 }, (_, i) => dateToIso(addDays(start, i)));
}

/**
 * Returns the ISO week key (e.g. "2024-W23") for a given date.
 * The week number follows ISO 8601 when weekStartDay=1.
 */
export function weekKey(isoDate: string, weekStartDay: 0 | 1 = 1): string {
  const date = parseISO(isoDate);
  const weekNum = getWeek(date, { weekStartsOn: weekStartDay });
  const year = getYear(date);
  return `${year}-W${String(weekNum).padStart(2, "0")}`;
}

/** Returns all ISO date strings for a full calendar month. */
export function monthDates(year: number, month: number): string[] {
  // month is 1-indexed
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(start);
  return eachDayOfInterval({ start, end }).map(dateToIso);
}

/** Returns true if dateA comes strictly before dateB. */
export function isBefore_(isoA: string, isoB: string): boolean {
  return isBefore(parseISO(isoA), parseISO(isoB));
}

/** Returns true if dateA comes strictly after dateB. */
export function isAfter_(isoA: string, isoB: string): boolean {
  return isAfter(parseISO(isoA), parseISO(isoB));
}

/** Returns true if isoA and isoB represent the same calendar day. */
export function isSameDay_(isoA: string, isoB: string): boolean {
  return isSameDay(parseISO(isoA), parseISO(isoB));
}

/** Returns the number of calendar days from isoA to isoB (positive if isoB is later). */
export function daysDiff(isoA: string, isoB: string): number {
  return differenceInCalendarDays(parseISO(isoB), parseISO(isoA));
}

/** Returns the previous ISO date (yesterday relative to the given date). */
export function previousDay(isoDate: string): string {
  return dateToIso(addDays(parseISO(isoDate), -1));
}

/** Returns the next ISO date. */
export function nextDay(isoDate: string): string {
  return dateToIso(addDays(parseISO(isoDate), 1));
}

/** Day-of-week index (0=Sunday … 6=Saturday) for an ISO date. */
export function dayOfWeek(isoDate: string): number {
  return getDay(parseISO(isoDate));
}

/** Returns a short day label ("M", "T", "W", etc.) for an ISO date. */
export function shortDayLabel(isoDate: string): string {
  return format(parseISO(isoDate), "EEEEE"); // single-char locale-aware label
}

/** Returns a friendly date label for the UI ("Today", "Yesterday", or "Mon 2"). */
export function friendlyDateLabel(isoDate: string, timezone: string): string {
  const today = todayInTimezone(timezone);
  if (isoDate === today) return "Today";
  if (isoDate === previousDay(today)) return "Yesterday";
  return format(parseISO(isoDate), "EEE d");
}
