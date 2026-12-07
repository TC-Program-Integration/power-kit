/**
 * @file range.ts
 * @description The text of the range the calendar shows ("November 2026", "Nov 1 - 7, 2026",
 * "Wednesday, Nov 4, 2026") and the days it covers. Built from Intl on UTC dates of the day
 * numbers, so the text never depends on the browser's time zone. No React here.
 */

import { addDays, monthEnd, monthStart, weekStart } from "./dates";
import type { DayString, SchedulerView } from "../types";

/** The first and last day (inclusive) of the range for a view around `day`; weeks start on `firstDay`. */
export function rangeOf(day: DayString, view: SchedulerView, firstDay = 0): { start: DayString; end: DayString } {
  if (view === "day") return { start: day, end: day };
  if (view === "week") {
    const start = weekStart(day, firstDay);
    return { start, end: addDays(start, 6) };
  }
  return { start: monthStart(day), end: monthEnd(day) };
}

/** A UTC Date for a day, for formatting only. */
function utc(day: DayString): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date));
}

/** Formats a day with Intl options in a locale, in UTC so the browser's zone is not used. */
function format(day: DayString, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utc(day));
}

/** The days of an entry as text, "Nov 2 - 4, 2026", or one day "Nov 2, 2026". */
export function daysLabel(start: DayString, end: DayString, locale: string): string {
  const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" };
  const formatter = new Intl.DateTimeFormat(locale, options);
  return start === end ? formatter.format(utc(start)) : formatter.formatRange(utc(start), utc(end));
}

/** The title of the range: the month, the week's first to last day, or the day. */
export function rangeLabel(day: DayString, view: SchedulerView, locale: string, firstDay = 0): string {
  if (view === "month") return format(day, locale, { month: "long", year: "numeric" });
  if (view === "day") return format(day, locale, { weekday: "long", month: "short", day: "numeric", year: "numeric" });
  const { start, end } = rangeOf(day, view, firstDay);
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).formatRange(utc(start), utc(end));
}

/** A day as a column heading: the short weekday and the day number, "Mon 9". */
export function dayHeading(day: DayString, locale: string): string {
  return format(day, locale, { weekday: "short", day: "numeric" });
}
