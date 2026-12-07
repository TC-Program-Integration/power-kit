/**
 * @file TeamBar.tsx
 * @description One bar of the team grid: an entry from its first to its last day in its row, or a travel band. An
 * entry is a real button (Tab reaches it, Enter selects it, the arrow keys move it) inside a draggable wrapper; a
 * band only says "Travel". Where it sits comes from CSS classes (column, span, lane), never inline styles.
 */

import { type DragEvent, useRef } from "react";
import { entryDescription } from "../EventContent";
import { AirplaneIcon, WarningTriangleIcon } from "../../icons/icons";
import { hasAlert } from "../logic/events";
import type { PlacedBar } from "../logic/lanes";
import type { SchedulerStrings } from "../strings";
import { useSlide } from "./useSlide";

/** The props of a bar. */
export interface TeamBarProps {
  bar: PlacedBar;
  text: SchedulerStrings;
  locale: string;
  selected: boolean;
  /** True while this entry is being dragged: it dims, and the ghost shows where it would land. */
  dragged?: boolean;
  /** How many days the grid shows: a bar slides to its new width when this changes (1, 2 or 4 weeks). */
  days: number;
  /** True while the bar is on its way out (its entry was taken away, or went to another row). */
  leaving?: boolean;
  onSelect: (id: string) => void;
  /** A key pressed on the entry; true when it was a move. */
  onKey: (bar: PlacedBar, key: string, shift: boolean) => boolean;
  onDragStart: (bar: PlacedBar, event: DragEvent<HTMLElement>) => void;
  /** An edge of the entry was grabbed to change its first or last day. */
  onEdgeStart: (bar: PlacedBar, edge: "start" | "end", event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}

/** The CSS classes of a bar. */
function classesOf({
  bar,
  selected,
  dragged,
  leaving,
}: Pick<TeamBarProps, "bar" | "selected" | "dragged" | "leaving">): string {
  const { entry, band } = bar;
  return [
    "pp-tg-bar",
    `pp-tg-c${bar.col}`,
    `pp-tg-s${bar.span}`,
    `pp-tg-l${bar.lane}`,
    `pp-sc-${entry.colour}`,
    entry.colourTo && `pp-sc-grad pp-sc-to-${entry.colourTo}`,
    band !== "main" && "pp-tg-travel",
    entry.pending && "pp-tg-pending",
    selected && "pp-tg-selected",
    dragged && "pp-tg-dragged",
    leaving && "is-leaving",
    bar.cutStart && "pp-tg-cut-start",
    bar.cutEnd && "pp-tg-cut-end",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The edge of a bar to drag: it only changes the first or the last day; the keyboard does the same with Shift and the arrows. */
function EdgeHandle({ edge, bar, onEdgeStart, onDragEnd }: TeamBarProps & { edge: "start" | "end" }) {
  return (
    <span
      className={`pp-tg-handle pp-tg-handle-${edge}`}
      draggable
      aria-hidden="true"
      onDragStart={(event) => {
        event.stopPropagation();
        onEdgeStart(bar, edge, event);
      }}
      onDragEnd={onDragEnd}
    />
  );
}

/** A bar: the entry's button, or a travel band. */
export function TeamBar(props: TeamBarProps) {
  const { bar, text, locale } = props;
  const { entry } = bar;
  const element = useRef<HTMLDivElement>(null);
  useSlide(element, `${props.days}-${bar.col}-${bar.span}-${bar.lane}`);
  if (bar.band !== "main") {
    return (
      <div
        ref={element}
        className={classesOf(props)}
        role="img"
        aria-label={`${text.travel}: ${entry.title}`}
        aria-hidden={props.leaving ? true : undefined}
      >
        <AirplaneIcon className="pp-tg-travel-icon" />
        <span className="pp-tg-title">{text.travel}</span>
      </div>
    );
  }
  return (
    <div
      ref={element}
      className={classesOf(props)}
      aria-hidden={props.leaving ? true : undefined}
      inert={props.leaving}
      draggable={entry.editable && !props.leaving}
      onDragStart={(event) => {
        props.onDragStart(bar, event);
      }}
      onDragEnd={props.onDragEnd}
    >
      <button
        type="button"
        className="pp-tg-button"
        data-entry-id={entry.id}
        aria-label={entryDescription(entry, text, locale)}
        onClick={() => {
          props.onSelect(entry.id);
        }}
        onKeyDown={(event) => {
          if (entry.editable && props.onKey(bar, event.key, event.shiftKey)) event.preventDefault();
        }}
      >
        {entry.pending && <span className="pp-sc-pending-tag">{text.pending}</span>}
        {hasAlert(entry) && (
          <span className="pp-sc-flag" aria-hidden="true">
            <WarningTriangleIcon />
          </span>
        )}
        <span className="pp-tg-title">{entry.title}</span>
      </button>
      {entry.editable && !bar.cutStart && <EdgeHandle edge="start" {...props} />}
      {entry.editable && !bar.cutEnd && <EdgeHandle edge="end" {...props} />}
    </div>
  );
}
