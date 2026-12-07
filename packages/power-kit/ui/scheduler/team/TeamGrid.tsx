/**
 * @file TeamGrid.tsx
 * @description The person-by-day view of the team: a row for each person, a column for each day over one to four
 * weeks, a row for the entries nobody has and one for the entries that belong to everyone (holidays). Entries are bars
 * in lanes. A bar can be dragged to another day or person (the drop on "Unassigned" takes the person off), picked
 * with Tab and Enter, and moved with the arrow keys; an item dragged in from outside can be dropped on a person and a
 * day; a click on an empty day picks it. Controlled: it changes nothing, it calls back like SchedulerCalendar.
 */

import { addDays } from "../logic/dates";
import { dayHeading, daysLabel } from "../logic/range";
import { useSchedulerStrings } from "../useSchedulerStrings";
import type {
  DayChange,
  DayRange,
  DayString,
  OutsideDrop,
  OutsideItem,
  SchedulerEvent,
  SchedulerResource,
} from "../types";
import { TeamRow, type RowKind } from "./TeamRow";
import { TeamToolbar } from "./TeamToolbar";
import { useTeamGrid } from "./useTeamGrid";
import "../../tokens.css";
import "../scheduler-bar.css";
import "../scheduler-events.css";
import "../scheduler-outlook.css";
import "../scheduler-gradient.css";
import "./team-grid.css";
import "../scheduler-motion.css";
import "./team-grid-bars.css";
import "./team-grid-drag.css";
import "./team-grid-lanes.css";
import "./team-grid-cols.css";
import "./team-grid-spans.css";

/** The props of the team grid. */
export interface TeamGridProps {
  events: readonly SchedulerEvent[];
  /** The people, one row each, in this order. */
  resources: readonly SchedulerResource[];
  /** The first day shown (a Sunday) and how many days (7, 14 or 28). */
  from: DayString;
  days: number;
  today: DayString;
  /** True to suppress the built-in toolbar when the host page provides its own master header. */
  hideToolbar?: boolean;
  selectedId?: string;
  onNavigate: (day: DayString) => void;
  onWeeks: (weeks: number) => void;
  onSelect?: (id: string) => void;
  onMove?: (change: DayChange) => void;
  onResize?: (change: DayChange) => void;
  /** A day of a row was clicked: the days to start a new entry on. */
  onCreateRange?: (range: DayRange) => void;
  outsideItem?: OutsideItem | null;
  onDropFromOutside?: (drop: OutsideDrop) => void;
}

/** The weeks the user can choose. */
const WEEK_CHOICES = [1, 2, 4];

/** The team grid with its toolbar. */
export function TeamGrid(props: TeamGridProps) {
  const { events, resources, from, days, today, outsideItem } = props;
  const { text, locale } = useSchedulerStrings();
  const handlers = useTeamGrid(props, outsideItem);

  const rows: { key: string; label: string; row: RowKind; entries: SchedulerEvent[] }[] = [
    // The row of everyone (holidays) is only there when something belongs to everyone: an empty row is a wasted line.
    ...(events.some((e) => e.team)
      ? [
          {
            key: "team",
            label: text.team.everyone,
            row: { kind: "team" as const },
            entries: events.filter((e) => e.team),
          },
        ]
      : []),
    ...resources.map((person) => ({
      key: person.id,
      label: person.title,
      row: { kind: "person" as const, id: person.id },
      entries: events.filter((e) => !e.team && e.resourceIds.includes(person.id)),
    })),
    {
      key: "unassigned",
      label: text.team.unassigned,
      row: { kind: "unassigned" },
      entries: events.filter((e) => !e.team && e.resourceIds.length === 0),
    },
  ];
  const last = addDays(from, days - 1);
  return (
    <div className={handlers.carrying ? "pp-tg pp-tg-carrying" : "pp-tg"}>
      {!props.hideToolbar && (
        <TeamToolbar
          text={text}
          label={daysLabel(from, last, locale)}
          weeks={days / 7}
          choices={WEEK_CHOICES}
          onPrevious={() => {
            props.onNavigate(addDays(from, -days));
          }}
          onNext={() => {
            props.onNavigate(addDays(from, days));
          }}
          onToday={() => {
            props.onNavigate(today);
          }}
          onWeeks={props.onWeeks}
        />
      )}
      {!props.hideToolbar && props.onMove && <p className="pp-sc-hint">{text.keyHelp}</p>}
      <section aria-label={text.team.grid} className="pp-tg-grid">
        <div className={`pp-tg-row pp-tg-head pp-tg-d${days}`}>
          <div className="pp-tg-name" />
          <div key={days} className="pp-tg-cells">
            {Array.from({ length: days }, (_, index) => addDays(from, index)).map((day) => (
              <div key={day} className={day === today ? "pp-tg-day pp-tg-today" : "pp-tg-day"}>
                {dayHeading(day, locale)}
              </div>
            ))}
          </div>
        </div>
        {rows.map(({ key, label, row, entries }) => (
          <TeamRow
            key={key}
            label={label}
            row={row}
            entries={entries}
            from={from}
            days={days}
            today={today}
            text={text}
            locale={locale}
            selectedId={props.selectedId}
            onSelect={(id) => props.onSelect?.(id)}
            onKey={handlers.onKey}
            onDragStart={handlers.onDragStart}
            onEdgeStart={handlers.onEdgeStart}
            onDragEnd={handlers.onDragEnd}
            onPick={handlers.onPick}
            onDrop={handlers.onDrop}
            dragging={handlers.dragging}
            onOver={handlers.onOver}
            preview={handlers.preview}
            draggedId={handlers.draggedId}
          />
        ))}
      </section>
    </div>
  );
}
