/**
 * @file events.ts
 * @description Converts the scheduler's day-string entries to the all-day events the calendar
 * library draws and converts what the library reports (Dates, exclusive end) back to day strings. An entry
 * with travel days is ONE library event from its first travel day to its last, so the library keeps the
 * travel on the same row as the visit; the content draws the travel as the lighter ends of the bar.
 * No React here.
 */

import { addDays, dateToDay, dayToDate, endToExclusiveDate, exclusiveDateToEnd } from "./dates";
import type { DayChange, DayRange, OutsideDrop, OutsideItem, SchedulerEvent } from "../types";

/** An all-day event in the shape the calendar library reads. */
export interface LibraryEvent {
  /** Unique in the calendar: the entry's id. */
  key: string;
  title: string;
  start: Date;
  end: Date;
  allDay: true;
  /** The people columns it appears in; undefined when unassigned. */
  resourceIds: readonly string[] | undefined;
  /** Travel days at the start of `start`..`end` (drawn as the lighter left end). */
  before: number;
  /** Travel days at the end of `start`..`end` (drawn as the lighter right end). */
  after: number;
  entry: SchedulerEvent;
}

/** The library event of an entry: its days plus the travel days before and after. */
function make(entry: SchedulerEvent, before: number, after: number): LibraryEvent {
  return {
    key: entry.id,
    title: entry.title,
    start: dayToDate(addDays(entry.start, -before)),
    end: endToExclusiveDate(addDays(entry.end, after)),
    allDay: true,
    resourceIds: entry.resourceIds.length > 0 ? entry.resourceIds : undefined,
    before,
    after,
    entry,
  };
}

/** The library events for the entries: one each, covering the travel days around it. */
export function toLibraryEvents(entries: readonly SchedulerEvent[]): LibraryEvent[] {
  return entries.map((entry) => make(entry, Math.max(0, entry.travelBefore), Math.max(0, entry.travelAfter)));
}

/** The event the library draws as a preview while an outside item is dragged over the calendar. */
export function outsidePreview(item: OutsideItem): LibraryEvent {
  const day = dateToDay(new Date());
  const entry: SchedulerEvent = {
    id: "outside-item",
    title: item.title,
    start: day,
    end: addDays(day, Math.max(1, item.days) - 1),
    resourceIds: [],
    kind: "",
    status: "",
    colour: "neutral",
    travelBefore: 0,
    travelAfter: 0,
    editable: true,
    pending: true,
    flags: [],
  };
  return make(entry, 0, 0);
}

/** The change the library reports for a moved or resized event, as days (the end comes back exclusive). */
export function toDayChange(event: LibraryEvent, start: Date, end: Date, resourceId?: unknown): DayChange {
  // The library moves the whole bar, travel included: the entry's own days are inside it.
  const first = addDays(dateToDay(start), event.before);
  const last = addDays(exclusiveDateToEnd(end), -event.after);
  const change: DayChange = { id: event.entry.id, start: first, end: last < first ? first : last };
  if (typeof resourceId === "string") change.resourceId = resourceId;
  return change;
}

/** The range of days the library reports for a selection (the end comes back exclusive for all-day selections). */
export function toDayRange(start: Date, end: Date, resourceId?: unknown): DayRange {
  const first = dateToDay(start);
  const atMidnight = end.getHours() === 0 && end.getMinutes() === 0 && end.getSeconds() === 0;
  const last = atMidnight ? exclusiveDateToEnd(end) : dateToDay(end);
  const range: DayRange = { start: first, end: last < first ? first : last };
  if (typeof resourceId === "string") range.resourceId = resourceId;
  return range;
}

/** Where an outside item landed: the drop day, the item's length, and the person column. */
export function toOutsideDrop(start: Date, item: OutsideItem, resourceId?: unknown): OutsideDrop {
  const first = dateToDay(start);
  const drop: OutsideDrop = { start: first, end: addDays(first, Math.max(1, item.days) - 1) };
  if (typeof resourceId === "string") drop.resourceId = resourceId;
  return drop;
}

const slug = (kind: string) => kind.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** The CSS classes of a bar: its colour, kind, and whether it is pending, travel, or flagged. */
export function classesOf(event: LibraryEvent): string {
  const { entry } = event;
  return [
    `pp-sc-${entry.colour}`,
    entry.colourTo && `pp-sc-grad pp-sc-to-${entry.colourTo}`,
    `pp-sc-kind-${slug(entry.kind)}`,
    entry.pending && "pp-sc-pending",
    (event.before > 0 || event.after > 0) && "pp-sc-has-travel",
    hasAlert(entry) && "pp-sc-flagged",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Whether an entry gets the red warning marker: its `alert`, or, when the page did not say, whether it has any flag. */
export function hasAlert(entry: { alert?: boolean; flags: readonly string[] }): boolean {
  return entry.alert ?? entry.flags.length > 0;
}
