/**
 * @file SchedulerCalendar.tsx
 * @description A controlled, presentational calendar for whole-day entries: month, week and day
 * views of React Big Calendar with drag and resize, behind the kit's toolbar and token theme.
 * It knows nothing about Dataverse. The page owns the data, the date and the view, and answers
 * the callbacks. Days are "YYYY-MM-DD" strings; the library only ever sees local-midnight Dates.
 */

import { useMemo, useRef } from "react";
import { DndCalendar, localizer, SCHEDULER_VIEWS } from "./dndCalendar";
import { EventContent, entryDescription } from "./EventContent";
import { KeyMoveContext, type KeyMoveHandler } from "./KeyMoveContext";
import { MoreContext } from "./MoreContext";
import { ShowMore } from "./ShowMore";
import { keyChange } from "./logic/keyMove";
import { ResourceHeader } from "./ResourceHeader";
import { Toolbar } from "./Toolbar";
import { dateToDay, dayToDate, step } from "./logic/dates";
import { classesOf, outsidePreview, toDayChange, toDayRange, toLibraryEvents, toOutsideDrop } from "./logic/events";
import { resourceIdAt } from "./logic/dropTarget";
import { bodyOf, defaultWorkHours, openAt, slotClass } from "./logic/hours";
import { rangeLabel } from "./logic/range";
import type { SchedulerCalendarProps, SchedulerView } from "./types";
import { usePrinting } from "./usePrinting";
import { useRowLimitSync } from "./useRowLimitSync";
import { useDragRowTop } from "./useDragRowTop";
import { useRestoreFocus } from "./useRestoreFocus";
import { useRemountAfterDrag } from "./useRemountAfterDrag";
import { useSchedulerStrings } from "./useSchedulerStrings";
import "../tokens.css";
import "./scheduler.css";
import "./scheduler-month.css";
import "./scheduler-more.css";
import "./scheduler-events.css";
import "./scheduler-outlook.css";
import "./scheduler-gradient.css";
import "./scheduler-travel.css";
import "./scheduler-dnd.css";
import "./scheduler-bar.css";
import "./scheduler-hours.css";
import "./scheduler-motion.css";

/** The toolbar and the calendar. Controlled: it changes nothing itself, it calls back. */
export function SchedulerCalendar(props: SchedulerCalendarProps) {
  const { events, resources, splitByPerson, view, date, today, selectedId, outsideItem, hideToolbar, allDayOnly } =
    props;
  const { text, locale } = useSchedulerStrings();
  const libraryEvents = useMemo(() => toLibraryEvents(events), [events]);
  const selected = libraryEvents.find((event) => event.entry.id === selectedId);
  const people = splitByPerson && view !== "month" ? [...resources] : undefined;
  const work = props.workHours ?? defaultWorkHours;
  const { bands, className: bodyClass } = bodyOf(view, people !== undefined);
  const root = useRef<HTMLDivElement>(null);
  // The month always fits its frame; a day with more entries than fit shows "+N". Paper is the exception: a printed
  // month shows every entry.
  const showAll = usePrinting() && view === "month";
  const more = useMemo(() => ({ onSelect: props.onSelect }), [props.onSelect]);
  useRowLimitSync(root, view);
  const effectiveBody = allDayOnly && view !== "month" ? "pp-sc-body pp-sc-short pp-sc-bands" : bodyClass;
  const todayDay = today ?? dateToDay(new Date());
  const messages = useMemo(() => ({ showMore: text.showMore, allDay: text.allDay }), [text]);
  const dropPerson = useRef<string>(undefined);
  const generation = useRemountAfterDrag(outsideItem);
  const restoreFocusTo = useRestoreFocus(events);
  useDragRowTop(root);
  const onKey: KeyMoveHandler = (entry, key, shift) => {
    const asked = keyChange(key, shift, entry, people ?? []);
    if (!asked) return false;
    restoreFocusTo(entry.id);
    (asked.kind === "move" ? props.onMove : props.onResize)?.(asked.change);
    return true;
  };
  const go = (direction: 1 | -1) => {
    props.onNavigate(step(date, view, direction));
  };

  return (
    <div className="pp-sc" ref={root}>
      {!hideToolbar && (
        <Toolbar
          label={rangeLabel(date, view, locale)}
          view={view}
          onPrevious={() => {
            go(-1);
          }}
          onNext={() => {
            go(1);
          }}
          onToday={() => {
            props.onNavigate(todayDay);
          }}
          onViewChange={props.onViewChange}
        />
      )}
      {!hideToolbar && props.onMove && <p className="pp-sc-hint">{text.keyHelp}</p>}
      {!hideToolbar && view !== "month" && !bands && !allDayOnly && (
        <p className="pp-sc-hint">{text.workHours(`${work.start}:00`, `${work.end}:00`)}</p>
      )}
      <MoreContext value={more}>
        <KeyMoveContext value={onKey}>
          <div
            key={`${view}-${String(bands)}`}
            className={effectiveBody}
            role="region"
            aria-label={text.calendar}
            onDropCapture={(event) => {
              dropPerson.current = resourceIdAt(event.target);
            }}
          >
            <DndCalendar
              key={generation}
              localizer={localizer}
              culture={locale}
              events={libraryEvents}
              startAccessor="start"
              endAccessor="end"
              titleAccessor="title"
              allDayAccessor={() => true}
              tooltipAccessor={(event) => entryDescription(event.entry, text, locale)}
              resources={people}
              resourceIdAccessor="id"
              resourceTitleAccessor="title"
              resourceAccessor={(event) => event.resourceIds ?? undefined}
              toolbar={false}
              step={60}
              timeslots={1}
              scrollToTime={openAt(work)}
              slotPropGetter={(slot) => ({ className: slotClass(slot, work) })}
              showAllEvents={showAll}
              views={SCHEDULER_VIEWS as SchedulerView[]}
              view={view}
              date={dayToDate(date)}
              getNow={() => dayToDate(todayDay)}
              messages={messages}
              selected={selected}
              selectable
              resizable
              draggableAccessor={(event) => event.entry.editable}
              resizableAccessor={(event) => event.entry.editable}
              eventPropGetter={(event) => ({ className: classesOf(event) })}
              components={{ event: EventContent, resourceHeader: ResourceHeader, showMore: ShowMore }}
              onNavigate={(next) => {
                props.onNavigate(dateToDay(next));
              }}
              onView={(next) => {
                props.onViewChange(next as SchedulerView);
              }}
              onSelectEvent={(event) => props.onSelect?.(event.entry.id)}
              onSelectSlot={(slot) => props.onCreateRange?.(toDayRange(slot.start, slot.end, slot.resourceId))}
              onEventDrop={({ event, start, end, resourceId }) =>
                props.onMove?.(toDayChange(event, new Date(start), new Date(end), resourceId))
              }
              onEventResize={({ event, start, end }) =>
                props.onResize?.(toDayChange(event, new Date(start), new Date(end)))
              }
              dragFromOutsideItem={outsideItem ? () => outsidePreview(outsideItem) : undefined}
              onDropFromOutside={({ start, resource }) => {
                if (outsideItem)
                  props.onDropFromOutside?.(
                    toOutsideDrop(new Date(start), outsideItem, resource ?? dropPerson.current),
                  );
              }}
              onDragOver={(event) => {
                if (outsideItem) event.preventDefault();
              }}
            />
          </div>
        </KeyMoveContext>
      </MoreContext>
    </div>
  );
}
