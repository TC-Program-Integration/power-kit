/**
 * @file travelParts.ts
 * @description How many days of a bar are travel before, the entry itself, and travel after, in the part of the bar
 * drawn on one row of the calendar (a month row is a week; a long entry is cut at the week's edge). No React here.
 */

import { dateToDay, dayNumber, exclusiveDateToEnd } from "./dates";
import type { LibraryEvent } from "./events";

/** Days of each part in the visible piece of a bar. */
export interface TravelParts {
  before: number;
  main: number;
  after: number;
}

/** The days of `[from, to]` (day numbers) that fall inside `[first, last]`. */
function within(from: number, to: number, first: number, last: number): number {
  return Math.max(0, Math.min(to, last) - Math.max(from, first) + 1);
}

/**
 * The parts of `event` inside the row that starts at `slotStart` and ends at `slotEnd` (an end at midnight is the day
 * after the last one). Without a row, the whole bar.
 */
export function travelParts(event: LibraryEvent, slotStart?: Date, slotEnd?: Date): TravelParts {
  const first = dayNumber(dateToDay(event.start));
  const last = dayNumber(exclusiveDateToEnd(event.end));
  const rowFirst = slotStart ? Math.max(first, dayNumber(dateToDay(slotStart))) : first;
  let rowLast = last;
  if (slotEnd) {
    const atMidnight = slotEnd.getHours() === 0 && slotEnd.getMinutes() === 0 && slotEnd.getSeconds() === 0;
    rowLast = Math.min(last, dayNumber(dateToDay(slotEnd)) - (atMidnight ? 1 : 0));
  }
  const mainFirst = first + event.before;
  const mainLast = last - event.after;
  return {
    before: within(first, mainFirst - 1, rowFirst, rowLast),
    main: within(mainFirst, mainLast, rowFirst, rowLast),
    after: within(mainLast + 1, last, rowFirst, rowLast),
  };
}
