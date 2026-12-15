/**
 * @file TableHead.tsx
 * @description The header row of DataTable, including the indeterminate "Select all" checkbox and
 * sortable column header buttons.
 */

import { useEffect, useRef } from "react";
import { useUiStrings } from "../i18n/language";
import type { SortDirection } from "./sortRows";

/** Minimal column metadata needed by the table header. */
export interface HeadColumn {
  key: string;
  header: string;
  sortable: boolean;
  align?: "right";
}

/** Active sort column and direction. */
export interface TableSort {
  key: string;
  direction: SortDirection;
}

/** Props for TableHead. */
export interface TableHeadProps {
  columns: readonly HeadColumn[];
  selectable?: boolean;
  allSelected: boolean;
  someSelected: boolean;
  sort: TableSort | null;
  onToggleAll: () => void;
  onToggleSort: (key: string) => void;
}

/** Renders the `<thead>` of a DataTable with accessible `indeterminate` and `aria-sort` states. */
export function TableHead({
  columns,
  selectable,
  allSelected,
  someSelected,
  sort,
  onToggleAll,
  onToggleSort,
}: TableHeadProps) {
  const strings = useUiStrings();
  const selectAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected;
    }
  }, [someSelected, allSelected]);

  return (
    <thead>
      <tr>
        {selectable ? (
          <th scope="col" className="pp-table-check">
            <input
              ref={selectAllRef}
              type="checkbox"
              aria-label={strings.selectAll}
              checked={allSelected}
              onChange={onToggleAll}
            />
          </th>
        ) : null}
        {columns.map((column) => (
          <th
            key={column.key}
            scope="col"
            className={column.align === "right" ? "pp-right" : undefined}
            aria-sort={
              sort?.key === column.key
                ? sort.direction === "asc"
                  ? "ascending"
                  : "descending"
                : column.sortable
                  ? "none"
                  : undefined
            }
          >
            {column.sortable ? (
              <button
                type="button"
                className="pp-table-sort"
                onClick={() => {
                  onToggleSort(column.key);
                }}
              >
                {column.header}
              </button>
            ) : (
              column.header
            )}
          </th>
        ))}
      </tr>
    </thead>
  );
}
