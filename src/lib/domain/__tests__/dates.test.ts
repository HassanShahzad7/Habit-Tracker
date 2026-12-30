import { describe, it, expect } from "vitest";
import {
  todayInTimezone,
  weekDatesContaining,
  weekKey,
  monthDates,
  isBefore_,
  isAfter_,
  isSameDay_,
  daysDiff,
  previousDay,
  nextDay,
  dayOfWeek,
} from "../dates";

describe("todayInTimezone", () => {
  it("returns a string in YYYY-MM-DD format", () => {
    const result = todayInTimezone("UTC");
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("weekDatesContaining", () => {
  it("returns 7 dates for a Monday-start week", () => {
    const dates = weekDatesContaining("2024-05-15", 1); // Wednesday
    expect(dates).toHaveLength(7);
    expect(dates[0]).toBe("2024-05-13"); // Monday
    expect(dates[6]).toBe("2024-05-19"); // Sunday
  });

  it("returns 7 dates for a Sunday-start week", () => {
    const dates = weekDatesContaining("2024-05-15", 0); // Wednesday
    expect(dates).toHaveLength(7);
    expect(dates[0]).toBe("2024-05-12"); // Sunday
    expect(dates[6]).toBe("2024-05-18"); // Saturday
  });

  it("includes the input date", () => {
    const dates = weekDatesContaining("2024-05-13", 1); // Monday
    expect(dates).toContain("2024-05-13");
  });
});

describe("weekKey", () => {
  it("produces consistent week keys for the same week", () => {
    expect(weekKey("2024-05-13", 1)).toBe(weekKey("2024-05-15", 1));
    expect(weekKey("2024-05-13", 1)).toBe(weekKey("2024-05-19", 1));
  });

  it("produces different keys for different weeks", () => {
    expect(weekKey("2024-05-13", 1)).not.toBe(weekKey("2024-05-20", 1));
  });

  it("sorts lexicographically in chronological order", () => {
    const weeks = ["2024-05-13", "2024-05-20", "2024-04-01"].map((d) =>
      weekKey(d, 1),
    );
    const sorted = [...weeks].sort();
    expect(sorted[0]).toBe(weekKey("2024-04-01", 1));
  });
});

describe("monthDates", () => {
  it("returns 31 days for January", () => {
    expect(monthDates(2024, 1)).toHaveLength(31);
  });

  it("returns 29 days for February in a leap year", () => {
    expect(monthDates(2024, 2)).toHaveLength(29);
  });

  it("returns 28 days for February in a non-leap year", () => {
    expect(monthDates(2023, 2)).toHaveLength(28);
  });

  it("starts and ends on the right dates", () => {
    const dates = monthDates(2024, 5);
    expect(dates[0]).toBe("2024-05-01");
    expect(dates[dates.length - 1]).toBe("2024-05-31");
  });
});

describe("date comparisons", () => {
  it("isBefore_ returns true for earlier date", () => {
    expect(isBefore_("2024-05-01", "2024-05-02")).toBe(true);
    expect(isBefore_("2024-05-02", "2024-05-01")).toBe(false);
    expect(isBefore_("2024-05-01", "2024-05-01")).toBe(false);
  });

  it("isAfter_ returns true for later date", () => {
    expect(isAfter_("2024-05-02", "2024-05-01")).toBe(true);
    expect(isAfter_("2024-05-01", "2024-05-02")).toBe(false);
    expect(isAfter_("2024-05-01", "2024-05-01")).toBe(false);
  });

  it("isSameDay_ returns true for identical dates", () => {
    expect(isSameDay_("2024-05-01", "2024-05-01")).toBe(true);
    expect(isSameDay_("2024-05-01", "2024-05-02")).toBe(false);
  });

  it("daysDiff is positive when second date is later", () => {
    expect(daysDiff("2024-05-01", "2024-05-08")).toBe(7);
    expect(daysDiff("2024-05-08", "2024-05-01")).toBe(-7);
  });
});

describe("previousDay / nextDay", () => {
  it("handles month boundaries", () => {
    expect(previousDay("2024-06-01")).toBe("2024-05-31");
    expect(nextDay("2024-05-31")).toBe("2024-06-01");
  });

  it("handles year boundaries", () => {
    expect(previousDay("2024-01-01")).toBe("2023-12-31");
    expect(nextDay("2023-12-31")).toBe("2024-01-01");
  });
});

describe("dayOfWeek", () => {
  it("returns 1 for Monday", () => {
    expect(dayOfWeek("2024-05-13")).toBe(1); // 2024-05-13 is a Monday
  });

  it("returns 0 for Sunday", () => {
    expect(dayOfWeek("2024-05-12")).toBe(0); // 2024-05-12 is a Sunday
  });
});
