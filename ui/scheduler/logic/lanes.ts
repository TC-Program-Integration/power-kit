/**
 * @file lanes.ts
 * @description The layout of one row of the team grid: each entry becomes a bar from its first to its last day, a
 * travel band before and after it when it has travel days, clipped to the days shown; an entry and its travel share one
 * lane, and entries that overlap (travel included) go to different lanes so none hides another. Columns are days counted from the first day shown. No React.
 */

import { addDays, daysBetween } from "./dates";
import type { DayString, SchedulerEvent } from "../types";

/** One bar in a row. */
export interface PlacedBar {
  entry: SchedulerEvent;
  /** The entry itself, or the travel before or after it. */
  band: "main" | "before" | "after";
  /** The first column (0 is the first day shown) and the number of columns it covers. */
  col: number;
  span: number;
  lane: number;
  /** True when the entry starts before the first day shown, or ends after the last: the bar is cut there. */
  cutStart: boolean;
  cutEnd: boolean;
}

/** A span of days of an entry, before it is clipped. */
interface Segment {
  entry: SchedulerEvent;
  band: PlacedBar["band"];
  start: DayString;
  end: DayString;
}

/** The segments of an entry: the entry, and its travel before and after. */
function segmentsOf(entry: SchedulerEvent): Segment[] {
  const parts: Segment[] = [{ entry, band: "main", start: entry.start, end: entry.end }];
  if (entry.travelBefore > 0) {
    parts.push({
      entry,
      band: "before",
      start: addDays(entry.start, -entry.travelBefore),
      end: addDays(entry.start, -1),
    });
  }
  if (entry.travelAfter > 0) {
    parts.push({ entry, band: "after", start: addDays(entry.end, 1), end: addDays(entry.end, entry.travelAfter) });
  }
  return parts;
}

/** The pieces of an entry that fall on the days shown (the entry and its travel), with their columns. */
function clippedPieces(entry: SchedulerEvent, from: DayString, dayCount: number) {
  return segmentsOf(entry).flatMap((segment) => {
    const first = daysBetween(from, segment.start);
    const last = daysBetween(from, segment.end);
    if (last < 0 || first > dayCount - 1) return [];
    const col = Math.max(first, 0);
    return [
      {
        ...segment,
        col,
        span: Math.min(last, dayCount - 1) - col + 1,
        cutStart: first < 0,
        cutEnd: last > dayCount - 1,
      },
    ];
  });
}

/**
 * The bars of a row, in lanes, and how many lanes there are (at least one). An entry and its travel are one unit: the unit
 * takes one lane for the whole of its days, so the travel before and after an entry is always in the entry's own lane,
 * beside it, and never mixed up with another entry's.
 */
export function placeBars(
  entries: readonly SchedulerEvent[],
  from: DayString,
  dayCount: number,
): { bars: PlacedBar[]; lanes: number } {
  const units = entries.flatMap((entry) => {
    const pieces = clippedPieces(entry, from, dayCount).sort((a, b) => a.col - b.col);
    if (pieces.length === 0) return [];
    const first = Math.min(...pieces.map((piece) => piece.col));
    const last = Math.max(...pieces.map((piece) => piece.col + piece.span - 1));
    return [{ entry, pieces, first, last }];
  });
  units.sort(
    (a, b) => a.first - b.first || b.last - b.first - (a.last - a.first) || a.entry.id.localeCompare(b.entry.id),
  );
  const laneEnds: number[] = [];
  const bars = units.flatMap(({ pieces, first, last }): PlacedBar[] => {
    let lane = laneEnds.findIndex((end) => end < first);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = last;
    return pieces.map(({ entry, band, col, span, cutStart, cutEnd }) => ({
      entry,
      band,
      col,
      span,
      lane,
      cutStart,
      cutEnd,
    }));
  });
  return { bars, lanes: Math.max(laneEnds.length, 1) };
}
