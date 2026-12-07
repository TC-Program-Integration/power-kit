import { describe, expect, it } from "vitest";
import { placeBars } from "@ui/scheduler/logic/lanes";
import { entry } from "@ui/scheduler/sample";

const e = (id: string, start: string, end: string, extra: Partial<Parameters<typeof entry>[0]> = {}) =>
  entry({ id, title: id, start, end, ...extra });

describe("placeBars", () => {
  it("puts an entry at its column with its span, in one lane", () => {
    const { bars, lanes } = placeBars([e("a", "2026-11-03", "2026-11-05")], "2026-11-01", 14);
    expect(bars).toEqual([expect.objectContaining({ col: 2, span: 3, lane: 0, cutStart: false, cutEnd: false })]);
    expect(lanes).toBe(1);
  });

  it("puts overlapping entries in different lanes and reuses a lane once it is free", () => {
    const { bars, lanes } = placeBars(
      [e("a", "2026-11-02", "2026-11-04"), e("b", "2026-11-03", "2026-11-03"), e("c", "2026-11-05", "2026-11-05")],
      "2026-11-01",
      14,
    );
    expect(Object.fromEntries(bars.map((b) => [b.entry.id, b.lane]))).toEqual({ a: 0, b: 1, c: 0 });
    expect(lanes).toBe(2);
  });

  it("keeps an entry's travel in the entry's own lane, never mixed up with another entry's", () => {
    // Nov 16-19 with two entries that each have a day of travel either side, so their travel overlaps the other's days.
    const { bars, lanes } = placeBars(
      [
        e("a", "2026-11-17", "2026-11-17", { travelBefore: 1, travelAfter: 1 }),
        e("b", "2026-11-18", "2026-11-18", { travelBefore: 1, travelAfter: 1 }),
      ],
      "2026-11-15",
      7,
    );
    const lanesOf = (id: string) => new Set(bars.filter((bar) => bar.entry.id === id).map((bar) => bar.lane));
    expect(lanesOf("a").size).toBe(1);
    expect(lanesOf("b").size).toBe(1);
    expect(lanesOf("a")).not.toEqual(lanesOf("b"));
    expect(lanes).toBe(2);
  });

  it("cuts an entry that starts before or ends after the days shown, and drops one outside them", () => {
    const { bars } = placeBars(
      [
        e("before", "2026-10-30", "2026-11-02"),
        e("after", "2026-11-13", "2026-11-20"),
        e("gone", "2026-12-01", "2026-12-02"),
      ],
      "2026-11-01",
      14,
    );
    expect(bars.map((b) => b.entry.id)).toEqual(["before", "after"]);
    expect(bars[0]).toMatchObject({ col: 0, span: 2, cutStart: true });
    expect(bars[1]).toMatchObject({ col: 12, span: 2, cutEnd: true });
  });

  it("adds a travel band before and after, each its own bar", () => {
    const { bars } = placeBars(
      [e("t", "2026-11-05", "2026-11-06", { travelBefore: 1, travelAfter: 2 })],
      "2026-11-01",
      14,
    );
    expect(bars.map((b) => [b.band, b.col, b.span])).toEqual([
      ["before", 3, 1],
      ["main", 4, 2],
      ["after", 6, 2],
    ]);
  });

  it("has one lane even with no entries", () => {
    expect(placeBars([], "2026-11-01", 7)).toEqual({ bars: [], lanes: 1 });
  });
});
