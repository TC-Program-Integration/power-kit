/**
 * @file ShowMore.tsx
 * @description What a crowded month day shows in place of the library's "+N more" link: one button with the number of
 * entries that do not fit ("+3"). It opens a short list of exactly those entries. The list is drawn inside the day's
 * own cell (placed with CSS classes), so it keeps the calendar's fonts and colours and needs no portal. The wrapper
 * has the library's "rbc-show-more" class so a press on it never starts a day selection.
 */

import { useContext, useEffect, useRef, useState } from "react";
import { usePresence } from "../motion/usePresence";
import { DismissIcon, WarningTriangleIcon } from "../icons/icons";
import { MoreContext } from "./MoreContext";
import { dateToDay } from "./logic/dates";
import { firstDayOfWeek } from "./logic/localizer";
import { dayHeading } from "./logic/range";
import { classesOf, hasAlert, type LibraryEvent } from "./logic/events";
import { entryDescription } from "./EventContent";
import { useSchedulerStrings } from "./useSchedulerStrings";

/** What the library gives its "show more" component. */
export interface ShowMoreProps {
  slotDate: Date;
  count: number;
  remainingEvents: LibraryEvent[];
}

/** The last columns of the week open the list towards the left, so it stays on the page. */
function opensLeft(day: Date): boolean {
  return (day.getDay() - firstDayOfWeek() + 7) % 7 >= 4;
}

/** The "+N" button of a day, and the list it opens. */
export function ShowMore({ slotDate, count, remainingEvents }: ShowMoreProps) {
  const { text, locale } = useSchedulerStrings();
  const actions = useContext(MoreContext);
  const [open, setOpen] = useState(false);
  const { mounted, closing } = usePresence(open);
  const root = useRef<HTMLSpanElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const day = dayHeading(dateToDay(slotDate), locale);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>(".pp-sc-more-item")?.focus();
    const away = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };

  return (
    <span ref={root} className={`rbc-show-more pp-sc-more ${opensLeft(slotDate) ? "pp-sc-more-left" : ""}`}>
      <button
        ref={opener}
        type="button"
        className="pp-sc-more-button"
        aria-expanded={open}
        aria-label={text.detailsLabel(count, day)}
        title={text.showMore(count)}
        onClick={() => {
          setOpen((was) => !was);
        }}
      >
        {text.details(count)}
      </button>
      {mounted && (
        <div
          className={`pp-sc-more-list ${closing ? "is-closing" : ""}`}
          role="group"
          aria-label={text.detailsList(day)}
          inert={closing}
        >
          <div className="pp-sc-more-head">
            <span>{day}</span>
            <button type="button" className="pp-sc-more-close" aria-label={text.close} onClick={close}>
              <DismissIcon className="pp-sc-more-icon" />
            </button>
          </div>
          {remainingEvents.map((event) => (
            <button
              key={event.key}
              type="button"
              className={`pp-sc-more-item ${classesOf(event)}`}
              aria-label={entryDescription(event.entry, text, locale)}
              onClick={() => {
                actions?.onSelect?.(event.entry.id);
                setOpen(false);
              }}
            >
              {hasAlert(event.entry) && <WarningTriangleIcon className="pp-sc-more-flag" />}
              <span className="pp-sc-event-title">{event.entry.title}</span>
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
