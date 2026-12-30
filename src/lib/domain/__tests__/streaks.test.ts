import { describe, it, expect } from "vitest";
import { calculateDailyStreak, calculateWeeklyStreak } from "../streaks";
import type { HabitScheduleVersion, HabitLog } from "@/types/database";

type V = Pick<
  HabitScheduleVersion,
  "effective_from" | "effective_until" | "frequency_type" | "specific_days" | "times_per_week"
>;
type L = Pick<HabitLog, "logged_date" | "completed" | "value">;

const dailyVersions: V[] = [
  {
    effective_from: "2024-01-01",
    effective_until: null,
    frequency_type: "daily",
    specific_days: [],
    times_per_week: null,
  },
];

const weekdayVersions: V[] = [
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

function log(date: string, completed: boolean, value: number | null = null): L {
  return { logged_date: date, completed, value };
}

describe("calculateDailyStreak — daily habit", () => {
  it("returns 0 when no logs", () => {
    const { current, longest } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      [],
      "2024-05-10",
    );
    expect(current).toBe(0);
    expect(longest).toBe(0);
  });

  it("calculates a simple 3-day streak", () => {
    const logs: L[] = [
      log("2024-05-08", true),
      log("2024-05-09", true),
      log("2024-05-10", true),
    ];
    const { current, longest } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-10",
    );
    expect(current).toBe(3);
    expect(longest).toBe(3);
  });

  it("today incomplete does NOT break the streak", () => {
    const logs: L[] = [
      log("2024-05-08", true),
      log("2024-05-09", true),
      log("2024-05-10", false), // today, not done yet
    ];
    const { current } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-10",
    );
    expect(current).toBe(2); // streak from May 8 and 9
  });

  it("a missed PAST day breaks the streak", () => {
    const logs: L[] = [
      log("2024-05-06", true),
      log("2024-05-07", true),
      // May 8 missed
      log("2024-05-09", true),
      log("2024-05-10", true),
    ];
    const { current, longest } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-10",
    );
    expect(current).toBe(2); // May 9–10
    expect(longest).toBe(2);
  });

  it("tracks longest streak separately from current", () => {
    const logs: L[] = [
      log("2024-05-01", true),
      log("2024-05-02", true),
      log("2024-05-03", true),
      // May 4 missed
      log("2024-05-05", true),
      log("2024-05-06", true),
    ];
    const { current, longest } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-06",
    );
    expect(longest).toBe(3);
    expect(current).toBe(2);
  });
});

describe("calculateDailyStreak — weekday habit", () => {
  it("weekends do NOT break the streak", () => {
    // 2024-05-10 = Friday, 2024-05-13 = Monday
    const logs: L[] = [
      log("2024-05-08", true), // Wednesday
      log("2024-05-09", true), // Thursday
      log("2024-05-10", true), // Friday
      // Saturday and Sunday are unscheduled — no logs needed
      log("2024-05-13", true), // Monday
    ];
    const { current } = calculateDailyStreak(
      baseHabit,
      weekdayVersions,
      logs,
      "2024-05-13",
    );
    expect(current).toBe(4); // Mon-Wed-Thu-Fri
  });

  it("missing a weekday does break the streak", () => {
    const logs: L[] = [
      log("2024-05-08", true),  // Wednesday
      // Thursday missed
      log("2024-05-10", true),  // Friday
    ];
    const { current } = calculateDailyStreak(
      baseHabit,
      weekdayVersions,
      logs,
      "2024-05-10",
    );
    expect(current).toBe(1); // only Friday
  });
});

describe("calculateDailyStreak — quantitative habit", () => {
  it("counts as complete when value >= target", () => {
    const logs: L[] = [
      log("2024-05-08", false, 10), // value 10 >= target 10
      log("2024-05-09", false, 8),  // value 8 < target 10 — incomplete
      log("2024-05-10", false, 15), // value 15 >= target 10
    ];
    const { current } = calculateDailyStreak(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-10",
      10, // targetValue
    );
    expect(current).toBe(1); // only May 10 (May 9 broke it)
  });
});

describe("calculateWeeklyStreak", () => {
  const weeklyVersions: V[] = [
    {
      effective_from: "2024-01-01",
      effective_until: null,
      frequency_type: "times_per_week",
      specific_days: [],
      times_per_week: 3,
    },
  ];

  it("returns 0 when no completed weeks", () => {
    const { current } = calculateWeeklyStreak(
      baseHabit,
      weeklyVersions,
      [],
      "2024-05-20", // today
      1, // Monday start
    );
    expect(current).toBe(0);
  });

  it("counts a week as complete when target met", () => {
    // 2024-05-13 = Monday, week 20
    const logs: L[] = [
      log("2024-05-13", true),
      log("2024-05-14", true),
      log("2024-05-15", true), // 3/3 — target met for week 20
    ];
    const { current } = calculateWeeklyStreak(
      baseHabit,
      weeklyVersions,
      logs,
      "2024-05-20", // today is in week 21, so week 20 is finalized
      1,
    );
    expect(current).toBe(1);
  });

  it("does not count the current incomplete week in streak", () => {
    const logs: L[] = [
      log("2024-05-13", true),
      log("2024-05-14", true),
      log("2024-05-15", true), // week 20 met
      log("2024-05-20", true), // only 1 completion in current week 21
    ];
    const { current } = calculateWeeklyStreak(
      baseHabit,
      weeklyVersions,
      logs,
      "2024-05-20", // today is week 21 — only partially done
      1,
    );
    expect(current).toBe(1); // just week 20 finalized
  });

  it("two consecutive met weeks = streak of 2", () => {
    const logs: L[] = [
      // Week 19: 2024-05-06 to 2024-05-12
      log("2024-05-06", true),
      log("2024-05-07", true),
      log("2024-05-08", true), // 3/3 met
      // Week 20: 2024-05-13 to 2024-05-19
      log("2024-05-13", true),
      log("2024-05-15", true),
      log("2024-05-17", true), // 3/3 met
    ];
    const { current } = calculateWeeklyStreak(
      baseHabit,
      weeklyVersions,
      logs,
      "2024-05-20",
      1,
    );
    expect(current).toBe(2);
  });
});
