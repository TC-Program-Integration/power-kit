/**
 * @file EventContent.tsx
 * @description What is drawn inside an entry's bar. The library's all-day bars are plain divs that
 * the keyboard cannot reach, so the content is a real button that fills the bar: Tab reaches it and
 * Enter or Space selects the entry (the click bubbles to the library's own handler), and the arrow keys move
 * or resize it when it can be changed (see keyMove.ts). Uses accessible SVG icons, no emojis.
 */

import { useContext } from "react";
import type { EventProps } from "react-big-calendar";
import { AirplaneIcon, WarningTriangleIcon } from "../icons/icons";
import { KeyMoveContext } from "./KeyMoveContext";
import { hasAlert, type LibraryEvent } from "./logic/events";
import { travelParts } from "./logic/travelParts";
import type { SchedulerEvent } from "./types";
import { daysLabel } from "./logic/range";
import type { SchedulerStrings } from "./strings";
import { useSchedulerStrings } from "./useSchedulerStrings";

/** The text read out for an entry: title, kind, status, days, "pending" and the flags. */
export function entryDescription(entry: SchedulerEvent, text: SchedulerStrings, locale: string): string {
  const days = daysLabel(entry.start, entry.end, locale);
  const parts = [text.entryLabel(entry.title, entry.kind, entry.status, days)];
  if (entry.pending) parts.push(text.pending);
  if (entry.flags.length > 0) parts.push(text.flags(entry.flags));
  return parts.join(", ");
}

/** A lighter end of a bar: travel days, with the airplane icon (the word "Travel" is its name for a screen reader, and shows only where it is long enough to be worth reading), `days` wide in this row. */
function TravelEnd({ days, label }: { days: number; label: string }) {
  return (
    <span className={`pp-sc-seg pp-sc-seg-travel pp-sc-span-${days}`}>
      <AirplaneIcon className="pp-sc-travel-icon" />
      <span className="pp-sc-event-title pp-sc-travel-word">{label}</span>
    </span>
  );
}

/** What the library hands the content besides the event: the row the piece of the bar is drawn in. */
type RowProps = EventProps<LibraryEvent> & { slotStart?: Date; slotEnd?: Date };

/**
 * The content of a bar: the entry's button (title, pending tag, flag icon), with its travel days drawn as lighter ends
 * on the same bar, so the travel always sits right next to the visit.
 */
export function EventContent({ event, slotStart, slotEnd }: RowProps) {
  const { text, locale } = useSchedulerStrings();
  const onKey = useContext(KeyMoveContext);
  const { entry } = event;
  const parts = travelParts(event, slotStart, slotEnd);

  const button = (
    <button
      type="button"
      className="pp-sc-event-button"
      data-entry-id={entry.id}
      aria-label={entryDescription(entry, text, locale)}
      onKeyDown={(keyEvent) => {
        if (entry.editable && onKey?.(entry, keyEvent.key, keyEvent.shiftKey)) keyEvent.preventDefault();
      }}
    >
      {entry.pending && <span className="pp-sc-pending-tag">{text.pending}</span>}
      {hasAlert(entry) && (
        <span className="pp-sc-flag" aria-hidden="true">
          <WarningTriangleIcon />
        </span>
      )}
      {entry.initials && (
        <span className="pp-sc-initials" aria-hidden="true">
          {entry.initials}
        </span>
      )}
      <span className="pp-sc-event-title">{entry.title}</span>
    </button>
  );
  if (parts.before === 0 && parts.after === 0) return button;

  return (
    <span className={`pp-sc-segs pp-sc-cols-${parts.before + parts.main + parts.after}`}>
      {parts.before > 0 && <TravelEnd days={parts.before} label={text.travel} />}
      {parts.main > 0 && <span className={`pp-sc-seg pp-sc-span-${parts.main}`}>{button}</span>}
      {parts.after > 0 && <TravelEnd days={parts.after} label={text.travel} />}
    </span>
  );
}
