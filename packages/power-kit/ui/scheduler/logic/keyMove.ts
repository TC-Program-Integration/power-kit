/**
 * @file keyMove.ts
 * @description The keyboard equivalent of dragging a bar, as the change it asks for: Left and Right move the entry
 * by a day, Shift with Left or Right changes its last day (never before its first), Up and Down give it to the
 * previous or next person when people are shown separately. Same shapes as the mouse gives (DayChange), so the page
 * answers both the same way. No React.
 */

import { addDays } from "./dates";
import type { DayChange, SchedulerEvent, SchedulerResource } from "../types";

/** A keyboard change: a move (days or person) or a resize (last day). */
export interface KeyChange {
  kind: "move" | "resize";
  change: DayChange;
}

/** The change a key press asks for on an entry; null when the key means nothing here or the change is not possible. */
export function keyChange(
  key: string,
  shift: boolean,
  entry: SchedulerEvent,
  people: readonly SchedulerResource[],
): KeyChange | null {
  if (key === "ArrowLeft" || key === "ArrowRight") {
    const step = key === "ArrowLeft" ? -1 : 1;
    if (!shift) {
      return {
        kind: "move",
        change: { id: entry.id, start: addDays(entry.start, step), end: addDays(entry.end, step) },
      };
    }
    const end = addDays(entry.end, step);
    return end < entry.start ? null : { kind: "resize", change: { id: entry.id, start: entry.start, end } };
  }
  if ((key === "ArrowUp" || key === "ArrowDown") && people.length > 0) {
    const now = people.findIndex((person) => person.id === entry.resourceIds[0]);
    const target = now + (key === "ArrowUp" ? -1 : 1);
    const next = target >= 0 ? people.at(target) : undefined;
    return next
      ? { kind: "move", change: { id: entry.id, start: entry.start, end: entry.end, resourceId: next.id } }
      : null;
  }
  return null;
}
