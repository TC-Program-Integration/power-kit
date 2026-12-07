/**
 * @file types.ts
 * @description The data the scheduler calendar takes and gives back. Days are whole Eastern
 * calendar days written "YYYY-MM-DD"; the calendar never sees a time of day or a time zone.
 */

/** A whole calendar day, "YYYY-MM-DD" (the Eastern day the business means, not the browser's). */
export type DayString = string;

/** The views of the calendar. */
export type SchedulerView = "month" | "week" | "day";

/** The Outlook category colours (scheduler-outlook.css), named as Outlook names them. */
export type OutlookColour =
  | "red"
  | "orange"
  | "peach"
  | "yellow"
  | "green"
  | "teal"
  | "olive"
  | "blue"
  | "purple"
  | "maroon"
  | "steel"
  | "dark-steel"
  | "gray"
  | "dark-gray"
  | "black"
  | "dark-red"
  | "dark-orange"
  | "dark-peach"
  | "dark-yellow"
  | "dark-green"
  | "dark-teal"
  | "dark-olive"
  | "dark-blue"
  | "dark-purple"
  | "dark-maroon";

/** The colour keys of an entry: one of the kit's six chart colours, an Outlook category colour, or neutral (unassigned, holidays). */
export type ColourKey = "c1" | "c2" | "c3" | "c4" | "c5" | "c6" | OutlookColour | "neutral";

/** One entry on the calendar. */
export interface SchedulerEvent {
  id: string;
  title: string;
  /** First day, inclusive. */
  start: DayString;
  /** Last day, inclusive (a one-day entry has the same start and end). */
  end: DayString;
  /** The people the entry belongs to (several for a holiday or a team visit); empty when unassigned. */
  resourceIds: readonly string[];
  /** What it is ("Booking", "Vacation", "Holiday"...); shown in the tooltip and by the legend. */
  kind: string;
  /** Its status text ("Planned", "Complete"...); shown in the tooltip. */
  status: string;
  colour: ColourKey;
  /** When set, the bar is a gradient from `colour` to this Outlook colour (one pair per booking). */
  colourTo?: OutlookColour;
  /** Travel days drawn as a lighter band before the first day. */
  travelBefore: number;
  /** Travel days drawn as a lighter band after the last day. */
  travelAfter: number;
  /** True for an entry that belongs to everyone, such as a holiday: the team grid draws it on its own row. */
  team?: boolean;
  /** False when the user may not move or resize it. */
  editable: boolean;
  /** True for a draft change that is not saved yet; drawn with a dashed edge and the word "Pending". */
  pending: boolean;
  /** Warning labels such as "Overlap" or "Weekend"; read out with the entry, and listed in its detail. */
  flags: readonly string[];
  /**
   * Whether the warnings need action, so the bar gets the red warning marker. A page with many harmless notes (a visit that
   * falls on a weekend) says false for those, or the marker is on every bar and means nothing. When absent, any flag is an alert.
   */
  alert?: boolean;
  /** Two letters that say who the entry is for, drawn on the bar when the colour is by person, so that people can be told apart without the colour (colour alone fails for a colour-blind user). */
  initials?: string;
}

/** One person (a row or column of the calendar). */
export interface SchedulerResource {
  id: string;
  title: string;
}

/** A move or resize: the entry's new days and, for a move, its new person. */
export interface DayChange {
  id: string;
  start: DayString;
  end: DayString;
  /** The person it was dropped on; undefined when the view has no people; null for the "Unassigned" row of the team grid. */
  resourceId?: string | null;
}

/** A range of days picked on an empty part of the calendar. */
export interface DayRange {
  start: DayString;
  end: DayString;
  resourceId?: string;
}

/** What the page is dragging in from outside the calendar (a backlog item). */
export interface OutsideItem {
  title: string;
  /** How many days the item lasts when dropped; at least 1. */
  days: number;
}

/** Where an outside item was dropped. */
export interface OutsideDrop {
  /** The day it was dropped on. */
  start: DayString;
  /** The last day, from the item's length. */
  end: DayString;
  /** The person column, when the view shows people. */
  resourceId?: string;
}

/** A legend entry: a colour key and the name it stands for. */
export interface LegendItem {
  colour: ColourKey;
  label: string;
}

/** The props of the scheduler calendar. */
export interface SchedulerCalendarProps {
  events: readonly SchedulerEvent[];
  resources: readonly SchedulerResource[];
  /** True to give each person a column in the week and day views; the month view ignores it. */
  splitByPerson?: boolean;
  view: SchedulerView;
  /** Any day inside the range shown. */
  date: DayString;
  /** The working day shaded in the hour grid of the week and day views (hours, 24-hour clock); 7 to 17 when omitted. */
  workHours?: { start: number; end: number };
  /** The day that counts as today (for the highlight and the Today button); the clock's day when omitted. */
  today?: DayString;
  /** True to suppress the built-in toolbar when the host page provides its own master header. */
  hideToolbar?: boolean;
  /** True to collapse the hour grid in week/day views when all entries are whole-day visits. */
  allDayOnly?: boolean;
  /** The id of the selected entry, drawn with a ring. */
  selectedId?: string;
  onNavigate: (day: DayString) => void;
  onViewChange: (view: SchedulerView) => void;
  /** An entry was dropped on another day (and, in a person column, another person). */
  onMove?: (change: DayChange) => void;
  /** An entry's first or last day was dragged. */
  onResize?: (change: DayChange) => void;
  /** An entry was clicked or activated with the keyboard. */
  onSelect?: (id: string) => void;
  /** A range of empty days was clicked or dragged over. */
  onCreateRange?: (range: DayRange) => void;
  /** What the page is dragging in from outside (set while a drag is in progress); null when nothing is. */
  outsideItem?: OutsideItem | null;
  /** The outside item was dropped on a day (and a person). */
  onDropFromOutside?: (drop: OutsideDrop) => void;
}
