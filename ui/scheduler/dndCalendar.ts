/**
 * @file dndCalendar.ts
 * @description Setup of the dragAndDrop higher-order component and localizer for React Big Calendar.
 */

import { Calendar } from "react-big-calendar";
import dragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import type { LibraryEvent } from "./logic/events";
import { unwrapDefault } from "./logic/interop";
import { createLocalizer } from "./logic/localizer";
import type { SchedulerResource, SchedulerView } from "./types";

/** Localizer instance for the calendar. */
export const localizer = createLocalizer();

/** Big calendar with DnD addon wrapped for interop. */
export const DndCalendar = unwrapDefault(dragAndDrop)<LibraryEvent, SchedulerResource>(Calendar);

/** Supported calendar views. */
export const SCHEDULER_VIEWS: readonly SchedulerView[] = ["month", "week", "day"];
