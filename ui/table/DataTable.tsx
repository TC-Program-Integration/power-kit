/**
 * @file DataTable.tsx
 * @description A table of records with sortable columns (controlled or uncontrolled), optional row
 * selection (with indeterminate Select All), and a loading state.
 */

import { type HTMLAttributes, type ReactNode, useMemo, useState } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { useLeavingList } from "../motion/useLeavingList";
import { Spinner } from "../spinner/Spinner";
import "../tokens.css";
import "./table.css";
import "./table-motion.css";
import { type SortValue, sortRows } from "./sortRows";
import { TableHead, type TableSort } from "./TableHead";

export type { TableSort } from "./TableHead";

/** One column of the table. */
export interface Column<Row> {
  key: string;
  header: string;
  /** How to draw the cell; the default is `String(row[key])`. */
  render?: (row: Row) => ReactNode;
  /** Makes the column sortable: the value the rows are ordered by. */
  sortValue?: (row: Row) => SortValue;
  align?: "right";
}

/** The props of a data table. */
export interface DataTableProps<Row> {
  /** What the table shows, read out by screen readers. */
  caption: string;
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  /** A unique id for a row. */
  rowKey: (row: Row) => string;
  /** Adds a checkbox column. */
  selectable?: boolean;
  selected?: readonly string[];
  onSelect?: (ids: string[]) => void;
  /** Controlled sort state; omit for internal client-side sorting. */
  sort?: TableSort | null;
  /** Called when a sortable header is clicked. */
  onSortChange?: (sort: TableSort) => void;
  /** Shows a loading indicator instead of `emptyText` while rows are being fetched. */
  loading?: boolean;
  /** Shown when there are no rows; the default is the kit's "Nothing to show." text. */
  emptyText?: string;
  /** Extra attributes for a row (a drag handle, a class): `className` is added to the table's own. */
  rowProps?: (row: Row) => HTMLAttributes<HTMLTableRowElement>;
}

/** The text of a cell when the column has no `render`. */
function plain<Row>(row: Row, key: string): string {
  const value = (row as Record<string, unknown>)[key];
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : "";
}

/** A table: click a sortable header to sort, click it again to reverse. */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  selectable,
  selected = [],
  onSelect,
  sort: controlledSort,
  onSortChange,
  loading = false,
  emptyText,
  rowProps,
}: DataTableProps<Row>) {
  const strings = useUiStrings();
  const locale = useLanguage().language === "fr" ? "fr-CA" : "en-CA";
  const [internalSort, setInternalSort] = useState<TableSort | null>(null);
  const sort = controlledSort !== undefined ? controlledSort : internalSort;

  const shown = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key);
    return column?.sortValue && sort ? sortRows(rows, column.sortValue, sort.direction, locale) : rows;
  }, [columns, locale, rows, sort]);

  const ids = shown.map(rowKey);
  const display = useLeavingList(shown, rowKey);
  const allSelected = ids.length > 0 && ids.every((id) => selected.includes(id));
  const someSelected = ids.some((id) => selected.includes(id));

  const toggleSort = (key: string) => {
    const next: TableSort = { key, direction: sort?.key === key && sort.direction === "asc" ? "desc" : "asc" };
    if (controlledSort === undefined) setInternalSort(next);
    onSortChange?.(next);
  };
  const toggleRow = (id: string) =>
    onSelect?.(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  const colSpan = columns.length + (selectable ? 1 : 0);

  return (
    <table className="pp-table" aria-busy={loading || undefined}>
      <caption>{caption}</caption>
      <TableHead
        columns={columns.map((c) => ({ key: c.key, header: c.header, sortable: Boolean(c.sortValue), align: c.align }))}
        selectable={selectable}
        allSelected={allSelected}
        someSelected={someSelected}
        sort={sort}
        onToggleAll={() => onSelect?.(allSelected ? [] : ids)}
        onToggleSort={toggleSort}
      />
      <tbody>
        {loading && display.length === 0 ? (
          <tr>
            <td className="pp-table-empty" colSpan={colSpan}>
              <Spinner label={strings.loading} />
            </td>
          </tr>
        ) : display.length === 0 ? (
          <tr>
            <td className="pp-table-empty" colSpan={colSpan}>
              {emptyText ?? strings.nothingToShow}
            </td>
          </tr>
        ) : (
          display.map(({ item: row, leaving }) => {
            const id = rowKey(row);
            const extra = leaving ? {} : (rowProps?.(row) ?? {});
            return (
              <tr
                key={id}
                {...extra}
                aria-hidden={leaving || undefined}
                inert={leaving}
                className={
                  [selected.includes(id) ? "pp-selected" : "", leaving ? "is-leaving" : "", extra.className]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
              >
                {selectable ? (
                  <td className="pp-table-check">
                    <input
                      type="checkbox"
                      aria-label={strings.selectRow(id)}
                      checked={selected.includes(id)}
                      onChange={() => toggleRow(id)}
                    />
                  </td>
                ) : null}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    data-label={column.header}
                    className={column.align === "right" ? "pp-right" : undefined}
                  >
                    {column.render ? column.render(row) : plain(row, column.key)}
                  </td>
                ))}
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
