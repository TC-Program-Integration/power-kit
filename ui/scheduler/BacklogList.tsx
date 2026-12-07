/**
 * @file BacklogList.tsx
 * @description A plain list of items that can be dragged into the calendar (HTML5 drag and drop).
 * The page keeps which item is being dragged and hands it to the calendar as `outsideItem`.
 */

import type { OutsideItem } from "./types";
import { useSchedulerStrings } from "./useSchedulerStrings";
import "../tokens.css";
import "./scheduler-bar.css";

/** The props of the backlog list. */
export interface BacklogListProps<T extends OutsideItem & { id: string }> {
  /** What the list is, read out by screen readers. */
  label: string;
  items: readonly T[];
  onDragStart: (item: T) => void;
  onDragEnd: () => void;
}

/** The items as a list; each row can be dragged onto the calendar. Dragging itself has no keyboard form; the keyboard route is the
 * page's entry form (PlanForm), which sets the same dates and person. */
export function BacklogList<T extends OutsideItem & { id: string }>({
  label,
  items,
  onDragStart,
  onDragEnd,
}: BacklogListProps<T>) {
  const { text } = useSchedulerStrings();
  return (
    <ul className="pp-sc-backlog" aria-label={label}>
      {items.map((item) => (
        <li
          key={item.id}
          className="pp-sc-backlog-item"
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData("text/plain", item.title);
            onDragStart(item);
          }}
          onDragEnd={onDragEnd}
        >
          {item.title} ({text.dayShort(item.days)})
        </li>
      ))}
    </ul>
  );
}
