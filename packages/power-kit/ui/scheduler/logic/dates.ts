/**
 * @file dates.ts
 * @description Whole-day arithmetic for the scheduler. Days are "YYYY-MM-DD" strings (Eastern
 * calendar days). The only place a Date is made is dayToDate, at local midnight, for the calendar
 * library; every other function works on the year, month and day numbers, so daylight saving and
 * the user's time zone can never move an entry to another day. No React here.
 */

import type { DayString, SchedulerView } from "../types";

const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads "YYYY-MM-DD" into numbers; throws for anything else, so a bad day is found at once. */
function parts(day: DayString): [number, number, number] {
  const match = DAY_PATTERN.exec(day);
  if (!match) throw new Error(`Not a day (YYYY-MM-DD): ${day}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Writes year, month (1-12) and day as "YYYY-MM-DD". */
function pad(year: number, month: number, day: number): DayString {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Whole days since 1970-01-01 for a day string (UTC arithmetic: no zone, no daylight saving). */
export function dayNumber(day: DayString): number {
  const [year, month, date] = parts(day);
  return Math.round(Date.UTC(year, month - 1, date) / 86_400_000);
}

/** The day string for a number of whole days since 1970-01-01. */
export function dayFromNumber(count: number): DayString {
  const date = new Date(count * 86_400_000);
  return pad(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** The day `count` days after `day` (negative for before). */
export function addDays(day: DayString, count: number): DayString {
  return dayFromNumber(dayNumber(day) + count);
}

/** Days between two days, `end - start`. */
export function daysBetween(start: DayString, end: DayString): number {
  return dayNumber(end) - dayNumber(start);
}

/** The weekday of a day, 0 = Sunday ... 6 = Saturday. */
export function weekday(day: DayString): number {
  return (((dayNumber(day) + 4) % 7) + 7) % 7;
}

/**
 * The calendar library's Date for a day: local midnight of that year, month and day. Use it at
 * the library boundary only. Local midnight keeps the same calendar day in every time zone and
 * across both daylight saving changes.
 */
export function dayToDate(day: DayString): Date {
  const [year, month, date] = parts(day);
  const result = new Date(2000, 0, 1);
  result.setFullYear(year, month - 1, date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/** The day a library Date falls on in the user's local calendar (the reverse of dayToDate). */
export function dateToDay(date: Date): DayString {
  return pad(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/** The library's exclusive end for an inclusive last day: local midnight of the next day. */
export function endToExclusiveDate(lastDay: DayString): Date {
  return dayToDate(addDays(lastDay, 1));
}

/** The inclusive last day for a library end date (exclusive, local midnight): one day earlier. */
export function exclusiveDateToEnd(end: Date): DayString {
  return addDays(dateToDay(end), -1);
}

/** The first day of the week that holds `day`; weeks start on `firstDay` (0 = Sunday). */
export function weekStart(day: DayString, firstDay = 0): DayString {
  return addDays(day, -((weekday(day) - firstDay + 7) % 7));
}

/** The first day of the month that holds `day`. */
export function monthStart(day: DayString): DayString {
  const [year, month] = parts(day);
  return pad(year, month, 1);
}

/** The last day of the month that holds `day`. */
export function monthEnd(day: DayString): DayString {
  const [year, month] = parts(day);
  return pad(year, month, new Date(Date.UTC(year, month, 0)).getUTCDate());
}

/** The day one view-step later (or earlier for a negative `direction`): a month, a week or a day. */
export function step(day: DayString, view: SchedulerView, direction: 1 | -1): DayString {
  if (view === "day") return addDays(day, direction);
  if (view === "week") return addDays(day, 7 * direction);
  const [year, month, date] = parts(day);
  const target = new Date(Date.UTC(year, month - 1 + direction, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  return pad(target.getUTCFullYear(), target.getUTCMonth() + 1, Math.min(date, last));
}
