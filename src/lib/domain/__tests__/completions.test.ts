import { describe, it, expect } from "vitest";
import { calculateCompletionRate, dailySummary } from "../completions";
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

const baseHabit = {
  start_date: "2024-01-01",
  end_date: null,
  archived_at: null,
};

function log(date: string, completed: boolean, value: number | null = null): L {
  return { logged_date: date, completed, value };
}

describe("calculateCompletionRate — daily habit", () => {
  it("returns 0 when no logs", () => {
    const rate = calculateCompletionRate(
      baseHabit,
      dailyVersions,
      [],
      "2024-05-01",
      "2024-05-07",
      "2024-05-07",
    );
    expect(rate.rate).toBe(0);
    expect(rate.scheduled).toBe(7);
    expect(rate.completed).toBe(0);
  });

  it("100% rate when all days completed", () => {
    const logs: L[] = [
      log("2024-05-01", true),
      log("2024-05-02", true),
      log("2024-05-03", true),
      log("2024-05-04", true),
      log("2024-05-05", true),
      log("2024-05-06", true),
      log("2024-05-07", true),
    ];
    const rate = calculateCompletionRate(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-01",
      "2024-05-07",
      "2024-05-07",
    );
    expect(rate.rate).toBe(1);
    expect(rate.completed).toBe(7);
  });

  it("calculates partial completion correctly", () => {
    const logs: L[] = [
      log("2024-05-01", true),
      log("2024-05-02", false),
      log("2024-05-03", true),
      log("2024-05-04", false),
    ];
    const rate = calculateCompletionRate(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-01",
      "2024-05-04",
      "2024-05-04",
    );
    expect(rate.completed).toBe(2);
    expect(rate.scheduled).toBe(4);
    expect(rate.rate).toBe(0.5);
  });

  it("caps endDate at today — future dates are excluded", () => {
    const logs: L[] = [log("2024-05-01", true)];
    // today is May 3, endDate is May 7 — only May 1–3 should count
    const rate = calculateCompletionRate(
      baseHabit,
      dailyVersions,
      logs,
      "2024-05-01",
      "2024-05-07",
      "2024-05-03", // today
    );
    expect(rate.scheduled).toBe(3); // only May 1, 2, 3
    expect(rate.completed).toBe(1);
  });

  it("unscheduled days don't count — weekday habit over a week", () => {
    const weekdayVersions: V[] = [
      {
        effective_from: "2024-01-01",
        effective_until: null,
        frequency_type: "specific_days",
        specific_days: [1, 2, 3, 4, 5],
        times_per_week: null,
      },
    ];
    const logs: L[] = [
      log("2024-05-13", true), // Mon
      log("2024-05-14", true), // Tue
      log("2024-05-15", true), // Wed
      log("2024-05-16", false), // Thu
      log("2024-05-17", false), // Fri
    ];
    const rate = calculateCompletionRate(
      baseHabit,
      weekdayVersions,
      logs,
      "2024-05-13", // Mon
      "2024-05-19", // Sun
      "2024-05-19",
    );
    expect(rate.scheduled).toBe(5); // Mon–Fri only
    expect(rate.completed).toBe(3);
    expect(rate.rate).toBeCloseTo(0.6);
  });
});

describe("dailySummary", () => {
  it("counts scheduled and completed habits for a date", () => {
    const summary = dailySummary(
      [
        {
          habit: baseHabit,
          versions: dailyVersions,
          log: log("2024-05-13", true),
          targetValue: null,
        },
        {
          habit: baseHabit,
          versions: dailyVersions,
          log: log("2024-05-13", false),
          targetValue: null,
        },
        {
          habit: baseHabit,
          versions: dailyVersions,
          log: null,
          targetValue: null,
        },
      ],
      "2024-05-13",
    );
    expect(summary.scheduled).toBe(3);
    expect(summary.completed).toBe(1);
    expect(summary.percentage).toBe(33);
  });

  it("excludes unscheduled habits", () => {
    const habitBeforeStart = {
      start_date: "2024-06-01",
      end_date: null,
      archived_at: null,
    };
    const summary = dailySummary(
      [
        {
          habit: baseHabit,
          versions: dailyVersions,
          log: log("2024-05-13", true),
          targetValue: null,
        },
        {
          habit: habitBeforeStart,
          versions: dailyVersions,
          log: null,
          targetValue: null,
        },
      ],
      "2024-05-13",
    );
    expect(summary.scheduled).toBe(1);
    expect(summary.completed).toBe(1);
    expect(summary.percentage).toBe(100);
  });
});
