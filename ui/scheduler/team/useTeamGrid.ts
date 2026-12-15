/**
 * @file useTeamGrid.ts
 * @description What happens on the team grid: a key on a bar (move, resize, person), dragging a bar or one of its edges, and dropping it
 * or an item from outside on a day of a row, or picking a day. A drop works out the days from where the bar was
 * grabbed (grab the second day of a bar and it lands with its second day on the target). After the page changes the
 * plan the bar is drawn again, perhaps in another row, so the focus goes back to it.
 */

import { type DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { addDays, daysBetween } from "../logic/dates";
import { keyChange } from "../logic/keyMove";
import type { PlacedBar } from "../logic/lanes";
import type { DayString, OutsideItem, SchedulerEvent } from "../types";
import type { TeamGridProps } from "./TeamGrid";
import { type DragPreview, type RowKind, rowKeyOf } from "./TeamRow";

/** The person a row stands for: an id, null for the Unassigned row, undefined for the row of everyone. */
const personOf = (row: RowKind): string | null | undefined =>
  row.kind === "person" ? row.id : row.kind === "unassigned" ? null : undefined;

/** The handlers of the grid. */
export function useTeamGrid(props: TeamGridProps, outsideItem: OutsideItem | null | undefined) {
  const { events, resources, from } = props;
  const dragged = useRef<{ entry: SchedulerEvent; offset: number; edge?: "start" | "end"; lane: number }>(undefined);
  const focusId = useRef<string>(undefined);
  const carryTimer = useRef<number>(undefined);
  // While something is dragged the bars let the drop through to the day under them (set after the drag has begun).
  const [carrying, setCarrying] = useState(false);
  // What the drag would give the entry, drawn as a ghost bar (like the calendar's live preview), and which entry it is.
  const [preview, setPreview] = useState<DragPreview | null>(null);
  const [draggedId, setDraggedId] = useState<string>();

  /** Cancels a pending carrying-state timer, if one is queued. */
  const clearCarryTimer = useCallback(() => {
    if (carryTimer.current !== undefined) {
      window.clearTimeout(carryTimer.current);
      carryTimer.current = undefined;
    }
  }, []);

  useEffect(() => clearCarryTimer, [clearCarryTimer]);

  useEffect(() => {
    if (!focusId.current) return;
    const bar = document.querySelector<HTMLElement>(`[data-entry-id="${CSS.escape(focusId.current)}"]`);
    if (bar) {
      bar.focus();
      focusId.current = undefined;
    }
  }, [events]);

  /** Starts a drag: the bars let the drop through to the days (after the drag has begun), and this one dims. */
  const begin = (id: string) => {
    clearCarryTimer();
    setDraggedId(id);
    carryTimer.current = window.setTimeout(() => {
      carryTimer.current = undefined;
      setCarrying(true);
    }, 0);
  };
  /** Ends a drag, dropped or not. */
  const finish = () => {
    clearCarryTimer();
    dragged.current = undefined;
    setCarrying(false);
    setPreview(null);
    setDraggedId(undefined);
  };
  /** The days (and row) a drop on `day` of `row` would give: an edge moves only its side, and the last day never comes
   *  before the first; a bar keeps its length and lands with the day it was grabbed on; an item from outside starts there. */
  const targetOf = (day: DayString, row: RowKind) => {
    const moving = dragged.current;
    if (moving?.edge) {
      const { start, end, colour, title, team, resourceIds } = moving.entry;
      const span =
        moving.edge === "start" ? { start: day <= end ? day : end, end } : { start, end: day >= start ? day : start };
      const rowKey = team ? "team" : resourceIds[0] ? `person:${resourceIds[0]}` : "unassigned";
      return { ...span, rowKey, lane: moving.lane, colour, title };
    }
    if (moving) {
      if (row.kind === "team") return null;
      const start = addDays(day, -moving.offset);
      const end = addDays(start, daysBetween(moving.entry.start, moving.entry.end));
      return { start, end, rowKey: rowKeyOf(row), lane: 0, colour: moving.entry.colour, title: moving.entry.title };
    }
    if (outsideItem) {
      if (row.kind !== "person") return null;
      const end = addDays(day, Math.max(1, outsideItem.days) - 1);
      return { start: day, end, rowKey: rowKeyOf(row), lane: 0, colour: "neutral" as const, title: outsideItem.title };
    }
    return null;
  };

  return {
    onKey: (bar: PlacedBar, key: string, shift: boolean): boolean => {
      const asked = keyChange(key, shift, bar.entry, resources);
      if (!asked) return false;
      focusId.current = bar.entry.id;
      (asked.kind === "move" ? props.onMove : props.onResize)?.(asked.change);
      return true;
    },
    onDragStart: (bar: PlacedBar, event: DragEvent<HTMLElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      const fraction = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
      const under = bar.col + Math.min(bar.span - 1, Math.max(0, Math.floor(fraction * bar.span)));
      dragged.current = { entry: bar.entry, offset: under - daysBetween(from, bar.entry.start), lane: bar.lane };
      begin(bar.entry.id);
      event.dataTransfer.setData("text/plain", bar.entry.title);
      event.dataTransfer.effectAllowed = "move";
    },
    onEdgeStart: (bar: PlacedBar, edge: "start" | "end", event: DragEvent<HTMLElement>) => {
      dragged.current = { entry: bar.entry, offset: 0, edge, lane: bar.lane };
      begin(bar.entry.id);
      event.dataTransfer.setData("text/plain", bar.entry.title);
      event.dataTransfer.effectAllowed = "move";
    },
    onDragEnd: finish,
    preview,
    draggedId,
    /** The pointer is over `day` of `row` with something dragged: shows where it would land. */
    onOver: (day: DayString, row: RowKind) => {
      const target = targetOf(day, row);
      setPreview((now) =>
        target && now?.rowKey === target.rowKey && now.start === target.start && now.end === target.end ? now : target,
      );
    },
    carrying: carrying || Boolean(outsideItem),
    dragging: () => dragged.current !== undefined || Boolean(outsideItem),
    onDrop: (day: DayString, row: RowKind) => {
      const moving = dragged.current;
      const target = targetOf(day, row);
      finish();
      if (!target) return;
      if (moving?.edge) {
        focusId.current = moving.entry.id;
        props.onResize?.({ id: moving.entry.id, start: target.start, end: target.end });
      } else if (moving) {
        props.onMove?.({ id: moving.entry.id, start: target.start, end: target.end, resourceId: personOf(row) });
      } else if (outsideItem) {
        props.onDropFromOutside?.({ start: target.start, end: target.end, resourceId: personOf(row) ?? undefined });
      }
    },
    onPick: (day: DayString, row: RowKind) => {
      props.onCreateRange?.({ start: day, end: day, resourceId: personOf(row) ?? undefined });
    },
  };
}
