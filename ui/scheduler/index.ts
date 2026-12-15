/**
 * @file index.ts
 * @description Subpath entry point for the scheduler and team grid components
 * (`@tc-program-integration/power-kit/ui/scheduler`), isolating the optional `react-big-calendar` peer dependency.
 */

export { BacklogList, type BacklogListProps } from "./BacklogList";
export { Legend, type LegendProps } from "./Legend";
export { SchedulerCalendar } from "./SchedulerCalendar";
export { Toolbar, type ToolbarProps } from "./Toolbar";
export { addDays, daysBetween, monthEnd, monthStart, step, weekday, weekStart } from "./logic/dates";
export { daysLabel, rangeLabel, rangeOf } from "./logic/range";
export { TeamGrid, type TeamGridProps } from "./team/TeamGrid";
export { useSchedulerStrings } from "./useSchedulerStrings";
export type {
  ColourKey,
  DayChange,
  DayRange,
  DayString,
  LegendItem,
  OutlookColour,
  OutsideDrop,
  OutsideItem,
  SchedulerCalendarProps,
  SchedulerEvent,
  SchedulerResource,
  SchedulerView,
} from "./types";
