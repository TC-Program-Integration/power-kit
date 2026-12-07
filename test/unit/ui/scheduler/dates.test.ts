import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addDays,
  dateToDay,
  dayFromNumber,
  dayNumber,
  dayToDate,
  daysBetween,
  endToExclusiveDate,
  exclusiveDateToEnd,
  monthEnd,
  monthStart,
  step,
  weekStart,
  weekday,
} from "@ui/scheduler/logic/dates";

const originalZone = process.env.TZ;

describe("day arithmetic", () => {
  it("adds days across month, year and leap-day boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts whole days and converts to a number and back", () => {
    expect(daysBetween("2026-03-07", "2026-03-10")).toBe(3);
    expect(dayFromNumber(dayNumber("2026-11-04"))).toBe("2026-11-04");
  });

  it("finds the weekday, the week start and the month bounds", () => {
    expect(weekday("2026-11-04")).toBe(3);
    expect(weekday("2026-11-01")).toBe(0);
    expect(weekStart("2026-11-04")).toBe("2026-11-01");
    expect(weekStart("2026-11-04", 1)).toBe("2026-11-02");
    expect(weekStart("2026-11-01", 1)).toBe("2026-10-26");
    expect(monthStart("2026-11-19")).toBe("2026-11-01");
    expect(monthEnd("2026-11-19")).toBe("2026-11-30");
    expect(monthEnd("2028-02-10")).toBe("2028-02-29");
  });

  it("steps by a day, a week or a month, keeping the day number inside short months", () => {
    expect(step("2026-11-04", "day", 1)).toBe("2026-11-05");
    expect(step("2026-11-04", "week", -1)).toBe("2026-10-28");
    expect(step("2026-11-04", "month", 1)).toBe("2026-12-04");
    expect(step("2026-01-31", "month", 1)).toBe("2026-02-28");
    expect(step("2026-01-15", "month", -1)).toBe("2025-12-15");
  });

  it("refuses text that is not a day", () => {
    expect(() => dayNumber("2026-1-5")).toThrow("Not a day");
  });
});

describe("day string to the library's local Date, in America/Toronto", () => {
  beforeAll(() => {
    process.env.TZ = "America/Toronto";
  });
  afterAll(() => {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
  });

  it("runs in the Toronto zone (the test setup works)", () => {
    expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(300);
    expect(new Date(2026, 6, 15).getTimezoneOffset()).toBe(240);
  });

  it("is local midnight of the same calendar day and reads back unchanged", () => {
    const date = dayToDate("2026-11-04");
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 10, 4, 0]);
    expect(dateToDay(date)).toBe("2026-11-04");
  });

  it("keeps every day of the spring change (2026-03-08, clocks go forward) on its own day", () => {
    for (const day of ["2026-03-07", "2026-03-08", "2026-03-09"]) expect(dateToDay(dayToDate(day))).toBe(day);
    expect(dayToDate("2026-03-08").getHours()).toBe(0);
    // That day is 23 hours long, yet the next day is still exactly one day later
    expect(dateToDay(dayToDate(addDays("2026-03-08", 1)))).toBe("2026-03-09");
    expect(exclusiveDateToEnd(endToExclusiveDate("2026-03-08"))).toBe("2026-03-08");
  });

  it("keeps every day of the autumn change (2026-11-01, clocks go back) on its own day", () => {
    for (const day of ["2026-10-31", "2026-11-01", "2026-11-02"]) expect(dateToDay(dayToDate(day))).toBe(day);
    expect(dayToDate("2026-11-01").getHours()).toBe(0);
    expect(exclusiveDateToEnd(endToExclusiveDate("2026-11-01"))).toBe("2026-11-01");
    // A visit over the change keeps its length in days
    expect(daysBetween(dateToDay(dayToDate("2026-10-30")), dateToDay(dayToDate("2026-11-03")))).toBe(4);
  });

  it("uses an exclusive midnight end that is one day after the last day", () => {
    const end = endToExclusiveDate("2026-11-30");
    expect([end.getMonth(), end.getDate(), end.getHours()]).toEqual([11, 1, 0]);
    expect(exclusiveDateToEnd(end)).toBe("2026-11-30");
  });
});

describe("day string to Date, in other zones", () => {
  afterAll(() => {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
  });

  it.each(["Pacific/Auckland", "Asia/Kolkata", "America/Los_Angeles", "UTC"])(
    "round-trips every day of 2026 in %s",
    (zone) => {
      process.env.TZ = zone;
      for (let count = 0; count < 365; count += 1) {
        const day = addDays("2026-01-01", count);
        expect(dateToDay(dayToDate(day))).toBe(day);
      }
    },
  );
});
