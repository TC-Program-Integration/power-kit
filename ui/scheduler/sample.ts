/**
 * @file sample.ts
 * @description Fake data for the scheduler showcase and its tests: three people, November 2026
 * with multi-day visits, travel days, a holiday, vacations, a draft and flagged entries, and a
 * small backlog to drag in. Nothing here comes from Dataverse.
 */

import type { LegendItem, OutsideItem, SchedulerEvent, SchedulerResource } from "./types";

/** The three people of the sample. */
export const sampleResources: SchedulerResource[] = [
  { id: "ana", title: "Ana Reyes" },
  { id: "ben", title: "Ben Okafor" },
  { id: "chloe", title: "Chloe Martin" },
];

/** The sample "today", a Wednesday in the first week of the month. */
export const sampleToday = "2026-11-04";

/** One sample entry; unspecified fields get plain defaults. */
export function entry(
  fields: Partial<SchedulerEvent> & Pick<SchedulerEvent, "id" | "title" | "start" | "end">,
): SchedulerEvent {
  return {
    resourceIds: [],
    kind: "Booking",
    status: "Planned",
    colour: "neutral",
    travelBefore: 0,
    travelAfter: 0,
    editable: true,
    pending: false,
    flags: [],
    ...fields,
  };
}

/** What each colour stands for in the sample: the person. */
export const sampleLegend: LegendItem[] = [
  { colour: "c1", label: "Ana Reyes" },
  { colour: "c2", label: "Ben Okafor" },
  { colour: "c3", label: "Chloe Martin" },
  { colour: "neutral", label: "Holiday" },
];

/** A backlog item to drag into the calendar. */
export interface BacklogItem extends OutsideItem {
  id: string;
}

/** Three bookings without a person yet. */
export const sampleBacklog: BacklogItem[] = [
  { id: "b1", title: "TC-8801 Ottawa", days: 3 },
  { id: "b2", title: "TC-8802 Regina", days: 2 },
  { id: "b3", title: "TC-8803 Gander", days: 1 },
];
