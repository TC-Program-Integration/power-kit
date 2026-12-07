import { describe, expect, it } from "vitest";
import { dayToDate } from "@ui/scheduler/logic/dates";
import { toLibraryEvents } from "@ui/scheduler/logic/events";
import { travelParts } from "@ui/scheduler/logic/travelParts";
import { entry } from "@ui/scheduler/sample";

/** One entry on Wed 4 to Thu 5 Nov 2026 with 1 travel day before and 2 after (Tue 3 to Sun 8). */
const [bar] = toLibraryEvents([
  entry({ id: "v", title: "v", start: "2026-11-04", end: "2026-11-05", travelBefore: 1, travelAfter: 2 }),
]);

describe("travelParts", () => {
  it("splits a whole bar into travel before, the entry and travel after", () => {
    expect(travelParts(bar)).toEqual({ before: 1, main: 2, after: 2 });
  });

  it("counts only the days inside one week row (Sun 1 to Sat 7), so the end of the bar goes on the next row", () => {
    const week1 = travelParts(bar, dayToDate("2026-11-01"), dayToDate("2026-11-08"));
    expect(week1).toEqual({ before: 1, main: 2, after: 2 });
    const cut = travelParts(bar, dayToDate("2026-11-01"), dayToDate("2026-11-05"));
    expect(cut).toEqual({ before: 1, main: 1, after: 0 });
    const next = travelParts(bar, dayToDate("2026-11-06"), dayToDate("2026-11-13"));
    expect(next).toEqual({ before: 0, main: 0, after: 2 });
  });
});
