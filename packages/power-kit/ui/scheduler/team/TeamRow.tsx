/**
 * @file TeamRow.tsx
 * @description One row of the team grid: the person's name, a cell for each day (the targets for dropping and for
 * picking days), and the entries drawn over them in lanes. The row grows with its busiest day.
 */

import type { DragEvent } from "react";
import { addDays, daysBetween, weekday } from "../logic/dates";
import { useLeavingList } from "../../motion/useLeavingList";
import { placeBars } from "../logic/lanes";
import type { PlacedBar } from "../logic/lanes";
import type { DayString, SchedulerEvent } from "../types";
import type { SchedulerStrings } from "../strings";
import { TeamBar, type TeamBarProps } from "./TeamBar";
import { useGrow } from "./useGrow";

/** Which row it is: a person, the entries nobody has, or the entries that belong to everyone. */
export type RowKind = { kind: "person"; id: string } | { kind: "unassigned" } | { kind: "team" };

/** A string that names a row, to say which row a preview belongs to. */
export function rowKeyOf(row: RowKind): string {
  return row.kind === "person" ? `person:${row.id}` : row.kind;
}

/** The days a drag would give an entry, drawn as a ghost bar in the row it would be in while the drag is on. */
export interface DragPreview {
  rowKey: string;
  /** The lane the ghost sits in: the dragged bar's own lane for a resize, else the first. */
  lane: number;
  start: DayString;
  end: DayString;
  colour: SchedulerEvent["colour"];
  title: string;
}

/** The props of a row. */
export interface TeamRowProps {
  label: string;
  row: RowKind;
  entries: readonly SchedulerEvent[];
  from: DayString;
  days: number;
  today: DayString;
  text: SchedulerStrings;
  locale: string;
  selectedId?: string;
  onSelect: (id: string) => void;
  onKey: TeamBarProps["onKey"];
  onDragStart: (bar: PlacedBar, event: DragEvent<HTMLElement>) => void;
  onEdgeStart: TeamBarProps["onEdgeStart"];
  onDragEnd: () => void;
  /** A cell was clicked (to pick that day) or something was dropped on it. */
  onPick: (day: DayString, row: RowKind) => void;
  onDrop: (day: DayString, row: RowKind) => void;
  /** True while something is being dragged, so cells accept a drop. */
  dragging: () => boolean;
  /** The pointer is over a day with something dragged: the grid works out the preview. */
  onOver: (day: DayString, row: RowKind) => void;
  /** What a drag would give the entry, and the entry being dragged (its bar dims while the ghost shows). */
  preview: DragPreview | null;
  draggedId?: string;
}

/** The CSS classes of a day cell. */
function cellClass(day: DayString, today: DayString): string {
  return `pp-tg-cell${weekday(day) % 6 === 0 ? " pp-tg-weekend" : ""}${day === today ? " pp-tg-today" : ""}`;
}

/** How many of the working days shown (Monday to Friday) have an entry of the person on them, and how many there are. */
export function bookedDays(bars: readonly PlacedBar[], from: DayString, days: number): { booked: number; of: number } {
  const working = Array.from({ length: days }, (_, index) => weekday(addDays(from, index)) % 6 !== 0);
  const covered = new Set<number>();
  for (const bar of bars) {
    if (bar.band !== "main" || bar.entry.team) continue;
    for (let day = bar.col; day < bar.col + bar.span; day++) if (working[day]) covered.add(day);
  }
  return { booked: covered.size, of: working.filter(Boolean).length };
}

/** Where the ghost goes in this row (clipped to the days shown), or null when the preview is for another row. */
function ghostOf(preview: DragPreview | null, rowKey: string, from: DayString, days: number) {
  if (preview?.rowKey !== rowKey) return null;
  const first = Math.max(0, daysBetween(from, preview.start));
  const last = Math.min(days - 1, daysBetween(from, preview.end));
  return last < first ? null : { ...preview, col: first, span: last - first + 1 };
}

/** A row: name, cells and bars. */
export function TeamRow(props: TeamRowProps) {
  const { label, row, from, days } = props;
  const { bars, lanes } = placeBars(props.entries, from, days);
  const dayList = Array.from({ length: days }, (_, index) => addDays(from, index));
  const ghost = ghostOf(props.preview, rowKeyOf(row), from, days);
  // A bar that goes (taken back, or moved to another row) stays in its place while it leaves.
  const load = bookedDays(bars, from, days);
  const drawn = useLeavingList(bars, (bar) => `${bar.entry.id}-${bar.band}`, `${from}-${days}`);
  const rowRef = useGrow(lanes);
  return (
    <div ref={rowRef} className={`pp-tg-row pp-tg-d${days}`} role="group" aria-label={label}>
      <div className="pp-tg-name">
        {label}
        {row.kind === "person" && (
          <span className="pp-tg-load">
            <meter min={0} max={load.of} value={load.booked} aria-hidden="true" />
            <span>{props.text.team.booked(load.booked, load.of)}</span>
          </span>
        )}
      </div>
      <div className={`pp-tg-body pp-tg-lanes-${Math.min(lanes, 12)}`}>
        <div key={days} className="pp-tg-cells" aria-hidden="true">
          {dayList.map((day) => (
            <button
              type="button"
              tabIndex={-1}
              key={day}
              className={cellClass(day, props.today)}
              onClick={() => {
                props.onPick(day, row);
              }}
              onDragOver={(event) => {
                if (!props.dragging()) return;
                if (!props.draggedId && row.kind !== "person") {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "none";
                  return;
                }
                event.preventDefault();
                props.onOver(day, row);
              }}
              onDragEnter={(e) => {
                if (props.dragging()) e.currentTarget.classList.add("pp-tg-over");
              }}
              onDragLeave={(e) => {
                e.currentTarget.classList.remove("pp-tg-over");
              }}
              onDrop={(e) => {
                e.currentTarget.classList.remove("pp-tg-over");
                e.preventDefault();
                props.onDrop(day, row);
              }}
            />
          ))}
        </div>
        {ghost && (
          <div className="pp-tg-ghosts" aria-hidden="true">
            <div
              className={`pp-tg-ghost pp-sc-${ghost.colour} pp-tg-c${ghost.col} pp-tg-s${ghost.span} pp-tg-l${ghost.lane}`}
            >
              <span className="pp-tg-title">{ghost.title}</span>
            </div>
          </div>
        )}
        <div className="pp-tg-bars">
          {drawn.map(({ item: bar, leaving }) => (
            <TeamBar
              leaving={leaving}
              days={days}
              key={`${bar.entry.id}-${bar.band}`}
              bar={bar}
              text={props.text}
              locale={props.locale}
              selected={bar.entry.id === props.selectedId}
              dragged={bar.entry.id === props.draggedId}
              onSelect={props.onSelect}
              onKey={props.onKey}
              onDragStart={props.onDragStart}
              onEdgeStart={props.onEdgeStart}
              onDragEnd={props.onDragEnd}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
