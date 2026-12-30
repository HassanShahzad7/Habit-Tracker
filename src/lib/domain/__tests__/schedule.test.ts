import { describe, it, expect } from "vitest";
import {
  isHabitScheduledOnDate,
  getScheduleVersionForDate,
  scheduledDatesInRange,
} from "../schedule";
import type { HabitScheduleVersion } from "@/types/database";

type VersionInput = Pick<
  HabitScheduleVersion,
  "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
>;

/** A simple daily habit active from start */
const dailyVersions: VersionInput[] = [
  {
    effective_from: "2024-01-01",
    effective_until: null,
    frequency_type: "daily",
    specific_days: [],
    times_per_week: null,
  },
];

/** Weekdays only (Mon=1 … Fri=5) */
const weekdayVersions: VersionInput[] = [
  {
    effective_from: "2024-01-01",
    effective_until: null,
    frequency_type: "specific_days",
    specific_days: [1, 2, 3, 4, 5],
    times_per_week: null,
  },
];

const baseHabit = {
  start_date: "2024-01-01",
  end_date: null,
  archived_at: null,
};

describe("getScheduleVersionForDate", () => {
  it("returns the version covering the date", () => {
    expect(getScheduleVersionForDate(dailyVersions, "2024-06-01")).toBe(
      dailyVersions[0],
    );
  });

  it("returns null before effective_from", () => {
    expect(getScheduleVersionForDate(dailyVersions, "2023-12-31")).toBeNull();
  });

  it("handles version transitions", () => {
    const versions: VersionInput[] = [
      {
        effective_from: "2024-01-01",
        effective_until: "2024-05-31",
        frequency_type: "daily",
        specific_days: [],
        times_per_week: null,
      },
      {
        effective_from: "2024-06-01",
        effective_until: null,
        frequency_type: "specific_days",
        specific_days: [1, 2, 3, 4, 5],
        times_per_week: null,
      },
    ];
    expect(getScheduleVersionForDate(versions, "2024-05-15")?.frequency_type).toBe("daily");
    expect(getScheduleVersionForDate(versions, "2024-06-15")?.frequency_type).toBe("specific_days");
  });
});

describe("isHabitScheduledOnDate", () => {
  it("daily habit: scheduled on any day after start", () => {
    expect(isHabitScheduledOnDate(baseHabit, dailyVersions, "2024-06-01")).toBe(true);
  });

  it("not scheduled before start_date", () => {
    expect(isHabitScheduledOnDate(baseHabit, dailyVersions, "2023-12-31")).toBe(false);
  });

  it("not scheduled after end_date", () => {
    const habit = { ...baseHabit, end_date: "2024-05-31" };
    expect(isHabitScheduledOnDate(habit, dailyVersions, "2024-06-01")).toBe(false);
    expect(isHabitScheduledOnDate(habit, dailyVersions, "2024-05-31")).toBe(true);
  });

  it("not scheduled after archived_at date", () => {
    const habit = { ...baseHabit, archived_at: "2024-06-01T10:00:00Z" };
    // archived on 2024-06-01 → 2024-06-01 is NOT scheduled (archived_at date)
    expect(isHabitScheduledOnDate(habit, dailyVersions, "2024-06-01")).toBe(false);
    expect(isHabitScheduledOnDate(habit, dailyVersions, "2024-05-31")).toBe(true);
  });

  it("weekday habit: scheduled on Monday", () => {
    // 2024-05-13 is a Monday
    expect(isHabitScheduledOnDate(baseHabit, weekdayVersions, "2024-05-13")).toBe(true);
  });

  it("weekday habit: not scheduled on Sunday", () => {
    // 2024-05-12 is a Sunday
    expect(isHabitScheduledOnDate(baseHabit, weekdayVersions, "2024-05-12")).toBe(false);
  });

  it("weekday habit: not scheduled on Saturday", () => {
    // 2024-05-11 is a Saturday
    expect(isHabitScheduledOnDate(baseHabit, weekdayVersions, "2024-05-11")).toBe(false);
  });

  it("times_per_week habit: scheduled on any day", () => {
    const versions: VersionInput[] = [
      {
        effective_from: "2024-01-01",
        effective_until: null,
        frequency_type: "times_per_week",
        specific_days: [],
        times_per_week: 3,
      },
    ];
    expect(isHabitScheduledOnDate(baseHabit, versions, "2024-05-12")).toBe(true); // Sunday
    expect(isHabitScheduledOnDate(baseHabit, versions, "2024-05-13")).toBe(true); // Monday
  });
});

describe("scheduledDatesInRange", () => {
  it("returns all dates for a daily habit", () => {
    const dates = scheduledDatesInRange(
      baseHabit,
      dailyVersions,
      "2024-05-01",
      "2024-05-07",
    );
    expect(dates).toHaveLength(7);
    expect(dates[0]).toBe("2024-05-01");
    expect(dates[6]).toBe("2024-05-07");
  });

  it("returns only weekdays for a weekday habit", () => {
    const dates = scheduledDatesInRange(
      baseHabit,
      weekdayVersions,
      "2024-05-13", // Monday
      "2024-05-19", // Sunday
    );
    expect(dates).toHaveLength(5); // Mon–Fri
  });

  it("respects start_date boundary", () => {
    const habit = { ...baseHabit, start_date: "2024-05-15" };
    const dates = scheduledDatesInRange(
      habit,
      dailyVersions,
      "2024-05-13",
      "2024-05-17",
    );
    expect(dates).toHaveLength(3); // May 15, 16, 17
    expect(dates[0]).toBe("2024-05-15");
  });
});
