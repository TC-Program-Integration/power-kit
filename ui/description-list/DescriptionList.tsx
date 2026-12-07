/**
 * @file DescriptionList.tsx
 * @description Label and value pairs, e.g. the summary of a record.
 */

import type { ReactNode } from "react";
import "../tokens.css";
import "./description-list.css";

/** One label and its value. */
export interface DescriptionItem {
  label: string;
  /** What to show; an empty value is drawn as a dash. */
  value: ReactNode;
}

/** The props of a description list. */
export interface DescriptionListProps {
  items: readonly DescriptionItem[];
  /** How many label/value pairs sit side by side; the default is 1. */
  columns?: 1 | 2;
}

/** True when there is nothing to show for a value. */
function isBlank(value: ReactNode): boolean {
  return value === null || value === undefined || value === false || value === "";
}

/** A `<dl>` of labels and values. */
export function DescriptionList({ items, columns = 1 }: DescriptionListProps) {
  return (
    <dl className={columns === 2 ? "pp-dl pp-two-columns" : "pp-dl"}>
      {items.map(({ label, value }) => (
        <div className="pp-dl-item" key={label}>
          <dt>{label}</dt>
          <dd>{isBlank(value) ? "-" : value}</dd>
        </div>
      ))}
    </dl>
  );
}
