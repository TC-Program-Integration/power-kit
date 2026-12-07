import { describe, expect, it } from "vitest";
import { dayToDate } from "@ui/scheduler/logic/dates";
import {
  classesOf,
  outsidePreview,
  toDayChange,
  toDayRange,
  toLibraryEvents,
  toOutsideDrop,
} from "@ui/scheduler/logic/events";
import { unwrapDefault } from "@ui/scheduler/logic/interop";
import { createLocalizer, firstDayOfWeek } from "@ui/scheduler/logic/localizer";
import { daysLabel, rangeLabel, rangeOf } from "@ui/scheduler/logic/range";
import { entry } from "@ui/scheduler/sample";
import { schedulerStrings } from "@ui/scheduler/strings";

const visit = entry({
  id: "v1",
  title: "TC-1 Montreal",
  start: "2026-11-02",
  end: "2026-11-04",
  resourceIds: ["ana"],
  colour: "c1",
  travelBefore: 1,
  travelAfter: 2,
});

describe("toLibraryEvents", () => {
  it("makes one event that covers the travel days before and after, with an exclusive midnight end", () => {
    const events = toLibraryEvents([visit]);
    expect(events).toHaveLength(1);
    const [bar] = events;
    expect(bar.key).toBe("v1");
    expect(bar.start).toEqual(dayToDate("2026-11-01"));
    expect(bar.end).toEqual(dayToDate("2026-11-07"));
    expect([bar.before, bar.after]).toEqual([1, 2]);
    expect(bar.allDay).toBe(true);
  });

  it("makes no band without travel days, and no person list for an unassigned entry", () => {
    const events = toLibraryEvents([entry({ id: "x", title: "x", start: "2026-11-02", end: "2026-11-02" })]);
    expect(events).toHaveLength(1);
    expect(events[0].resourceIds).toBeUndefined();
  });
});

describe("what the library reports, back to days", () => {
  const [main] = toLibraryEvents([visit]);

  it("turns a drop into days (end back to inclusive) and keeps the person column", () => {
    // the bar holds 1 travel day before and 2 after, so the entry itself is inside it
    const change = toDayChange(main, dayToDate("2026-11-10"), dayToDate("2026-11-16"), "ben");
    expect(change).toEqual({ id: "v1", start: "2026-11-11", end: "2026-11-13", resourceId: "ben" });
    expect(toDayChange(main, dayToDate("2026-11-10"), dayToDate("2026-11-14"))).not.toHaveProperty("resourceId");
    expect(toDayChange(main, dayToDate("2026-11-10"), dayToDate("2026-11-14"), 7)).not.toHaveProperty("resourceId");
    // resized so short that the travel would eat the entry: the entry keeps its first day
    expect(toDayChange(main, dayToDate("2026-11-10"), dayToDate("2026-11-12"))).toMatchObject({
      start: "2026-11-11",
      end: "2026-11-11",
    });
  });

  it("reads a selected range with an exclusive or an end-of-day end, and never ends before it starts", () => {
    expect(toDayRange(dayToDate("2026-11-03"), dayToDate("2026-11-06"))).toEqual({
      start: "2026-11-03",
      end: "2026-11-05",
    });
    const endOfDay = new Date(2026, 10, 5, 23, 59, 59, 999);
    expect(toDayRange(dayToDate("2026-11-03"), endOfDay, "ana")).toEqual({
      start: "2026-11-03",
      end: "2026-11-05",
      resourceId: "ana",
    });
    expect(toDayRange(dayToDate("2026-11-03"), dayToDate("2026-11-03")).end).toBe("2026-11-03");
  });

  it("turns an outside drop into days from the item's length, at least one day", () => {
    expect(toOutsideDrop(dayToDate("2026-11-12"), { title: "a", days: 3 }, "ben")).toEqual({
      start: "2026-11-12",
      end: "2026-11-14",
      resourceId: "ben",
    });
    expect(toOutsideDrop(dayToDate("2026-11-12"), { title: "a", days: 0 })).toEqual({
      start: "2026-11-12",
      end: "2026-11-12",
    });
  });

  it("previews an outside item as a pending event with its title", () => {
    const preview = outsidePreview({ title: "TC-9", days: 2 });
    expect(preview.title).toBe("TC-9");
    expect(preview.entry.pending).toBe(true);
  });
});

describe("classesOf", () => {
  it("names the colour, kind, pending, flagged and travel classes", () => {
    const flagged = entry({
      id: "f",
      title: "f",
      start: "2026-11-02",
      end: "2026-11-02",
      colour: "c2",
      kind: "Site Visit",
      pending: true,
      flags: ["Overlap"],
    });
    const [main] = toLibraryEvents([flagged]);
    expect(classesOf(main).split(" ")).toEqual(["pp-sc-c2", "pp-sc-kind-site-visit", "pp-sc-pending", "pp-sc-flagged"]);
    expect(classesOf(toLibraryEvents([visit])[0])).toContain("pp-sc-has-travel");
    expect(classesOf(main)).not.toContain("pp-sc-has-travel");
  });
});

describe("range text", () => {
  it("gives the days of each view", () => {
    expect(rangeOf("2026-11-04", "day")).toEqual({ start: "2026-11-04", end: "2026-11-04" });
    expect(rangeOf("2026-11-04", "week")).toEqual({ start: "2026-11-01", end: "2026-11-07" });
    expect(rangeOf("2026-11-04", "week", 1)).toEqual({ start: "2026-11-02", end: "2026-11-08" });
    expect(rangeOf("2026-11-04", "month")).toEqual({ start: "2026-11-01", end: "2026-11-30" });
  });

  it("writes the month, the week and the day in a locale, without the browser's zone", () => {
    expect(rangeLabel("2026-11-04", "month", "en-CA")).toBe("November 2026");
    expect(rangeLabel("2026-11-04", "week", "en-CA")).toContain("Nov 1");
    expect(rangeLabel("2026-11-04", "day", "en-CA")).toContain("Wednesday");
    expect(rangeLabel("2026-11-04", "month", "fr-CA")).toBe("novembre 2026");
    expect(daysLabel("2026-11-02", "2026-11-02", "en-CA")).toBe("Nov 2, 2026");
    expect(daysLabel("2026-11-02", "2026-11-04", "en-CA")).toContain("2");
  });
});

describe("localizer, interop and text", () => {
  it("formats day numbers and weekdays through Intl and starts the week on Sunday", () => {
    const localizer = createLocalizer();
    const day = dayToDate("2026-11-04");
    expect(localizer.format(day, "day-number", "en-CA")).toBe("4");
    expect(localizer.format(day, "weekday", "en-CA")).toBe("Wed");
    expect(localizer.format(day, "no-such-format", "en-CA")).toContain("2026");
    expect(localizer.format(day, "month-header")).toBe("November 2026");
    expect(localizer.format({ start: day, end: dayToDate("2026-11-07") }, "long-date", "en-CA")).toContain("Nov");
    expect(firstDayOfWeek()).toBe(0);
    const header = localizer.formats.dayRangeHeaderFormat;
    expect(typeof header === "function" && header({ start: day, end: dayToDate("2026-11-07") }, "en-CA")).toContain(
      "2026",
    );
    expect(typeof header === "function" && header({ start: day, end: dayToDate("2026-11-07") })).toContain("2026");
  });

  it("reads a CommonJS default import either way", () => {
    const fn = () => 1;
    expect(unwrapDefault(fn)).toBe(fn);
    expect(unwrapDefault({ default: fn })).toBe(fn);
    const plain = { a: 1 };
    expect(unwrapDefault(plain)).toBe(plain);
    expect(unwrapDefault(null)).toBeNull();
  });

  it("has English text and a French table of the same shape", () => {
    expect(schedulerStrings.en.showMore(3)).toBe("+3 more");
    expect(schedulerStrings.fr.showMore(3)).toBe("+3 de plus");
    expect(schedulerStrings.fr.today).toBe("Aujourd'hui");
    expect(Object.keys(schedulerStrings.fr)).toEqual(Object.keys(schedulerStrings.en));
    expect(schedulerStrings.en.flags(["A", "B"])).toBe("Flags: A, B");
  });
});
