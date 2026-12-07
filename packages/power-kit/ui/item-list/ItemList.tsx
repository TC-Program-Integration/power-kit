/**
 * @file ItemList.tsx
 * @description A list of records with an optional selection, opened with Enter or a click.
 */

import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { useUiStrings } from "../i18n/language";
import { Spinner } from "../spinner/Spinner";
import "../tokens.css";
import "./item-list.css";

/** One entry of the list. */
export interface ListItem {
  id: string;
  primary: string;
  secondary?: string;
  /** Shown at the end of the row, e.g. a `<Badge>`. */
  badge?: ReactNode;
}

/** The props of an item list. */
export interface ItemListProps {
  /** What the list is, read out by screen readers. */
  label: string;
  items: readonly ListItem[];
  /** How many items can be selected; the default is "none". */
  selection?: "none" | "single" | "multiple";
  /** The ids of the selected items. */
  selected?: readonly string[];
  onSelect?: (ids: string[]) => void;
  /** Called with the id when the user presses Enter on an item or double-clicks it. */
  onOpen?: (id: string) => void;
  loading?: boolean;
  /** Shown when there are no items; the default is the kit's "Nothing to show." text. */
  emptyText?: string;
}

/** The new selection after the user chose `id`. */
function choose(selection: "single" | "multiple", selected: readonly string[], id: string): string[] {
  if (selection === "single") return [id];
  return selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
}

/** A keyboard-friendly list: Up/Down/Home/End move, Space selects, Enter opens. */
export function ItemList({
  label,
  items,
  selection = "none",
  selected = [],
  onSelect,
  onOpen,
  loading,
  emptyText,
}: ItemListProps) {
  const strings = useUiStrings();
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  if (loading) return <Spinner />;
  if (items.length === 0) return <p className="pp-item-list-empty">{emptyText ?? strings.nothingToShow}</p>;
  const interactive = selection !== "none" || onOpen !== undefined;
  const current = Math.min(active, items.length - 1);

  const move = (to: number) => {
    setActive(to);
    rows.current[to]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, index: number, id: string) => {
    const last = items.length - 1;
    const target = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }[
      event.key
    ];
    if (target !== undefined) {
      event.preventDefault();
      move(target);
    } else if (event.key === " " && selection !== "none") {
      event.preventDefault();
      onSelect?.(choose(selection, selected, id));
    } else if (event.key === "Enter" && onOpen) {
      event.preventDefault();
      onOpen(id);
    }
  };

  return (
    <ul
      className="pp-item-list"
      role={interactive ? "listbox" : undefined}
      aria-label={label}
      aria-multiselectable={selection === "multiple" ? true : undefined}
    >
      {items.map((item, index) => {
        const isSelected = selected.includes(item.id);
        const className = isSelected ? "pp-item pp-selected" : "pp-item";
        const content = (
          <>
            <span className="pp-item-text">
              <span className="pp-item-primary">{item.primary}</span>
              {item.secondary ? <span className="pp-item-secondary">{item.secondary}</span> : null}
            </span>
            {item.badge}
          </>
        );
        if (!interactive) {
          return (
            <li key={item.id} className={className}>
              {content}
            </li>
          );
        }
        return (
          <li
            key={item.id}
            ref={(element) => {
              rows.current[index] = element;
            }}
            className={className}
            role="option"
            aria-selected={selection === "none" ? undefined : isSelected}
            tabIndex={index === current ? 0 : -1}
            onFocus={() => {
              setActive(index);
            }}
            onClick={() => {
              if (selection !== "none") onSelect?.(choose(selection, selected, item.id));
            }}
            onDoubleClick={() => {
              onOpen?.(item.id);
            }}
            onKeyDown={(event) => {
              onKeyDown(event, index, item.id);
            }}
          >
            {content}
          </li>
        );
      })}
    </ul>
  );
}
