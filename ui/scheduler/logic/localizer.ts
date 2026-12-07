/**
 * @file localizer.ts
 * @description The date localizer React Big Calendar needs, built on Intl so the page ships no
 * date library. The library hands it local-midnight Dates (see dayToDate), so formatting uses the
 * local fields. Format names ("weekday", "day-number"...) replace the library's format strings.
 * Only the names the month, week and day views ask for are written.
 */

import { type DateRange, type DateRangeFormatFunction, DateLocalizer, type FormatInput } from "react-big-calendar";

/** Intl options for each format name the views use. */
const options: Record<string, Intl.DateTimeFormatOptions> = {
  "day-number": { day: "numeric" },
  weekday: { weekday: "short" },
  "weekday-day": { weekday: "short", day: "numeric" },
  "month-header": { month: "long", year: "numeric" },
  "day-header": { weekday: "long", month: "short", day: "numeric" },
  "long-date": { weekday: "short", month: "short", day: "numeric", year: "numeric" },
  hour: { hour: "numeric" },
};

/** Formats a value with a named format in a culture ("en-CA", "fr-CA"); an unknown name gives the long date. */
function formatValue(value: FormatInput, name: string, culture: string | undefined): string {
  const chosen = options[name] ?? options["long-date"];
  const formatter = new Intl.DateTimeFormat(culture ?? "en-CA", chosen);
  if (typeof value === "object" && "start" in value) return formatter.formatRange(value.start, value.end);
  return formatter.format(new Date(value));
}

/** Formats a range of days ("Nov 1 - 7, 2026") for the headers of the library's own toolbar and agenda. */
const rangeFormat: DateRangeFormatFunction = (range: DateRange, culture) =>
  new Intl.DateTimeFormat(culture ?? "en-CA", options["long-date"]).formatRange(range.start, range.end);

/** The first day of the week: Sunday (0), as in Canada for both English and French. */
export function firstDayOfWeek(): number {
  return 0;
}

/** Builds the localizer; call once at module level (the library compares it by identity). */
export function createLocalizer(): DateLocalizer {
  return new DateLocalizer({
    formats: {
      dateFormat: "day-number",
      weekdayFormat: "weekday",
      dayFormat: "weekday-day",
      monthHeaderFormat: "month-header",
      dayHeaderFormat: "day-header",
      dayRangeHeaderFormat: rangeFormat,
      agendaHeaderFormat: rangeFormat,
      timeGutterFormat: "hour",
    },
    firstOfWeek: firstDayOfWeek,
    format: formatValue,
  });
}
