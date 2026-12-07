/**
 * @file sortRows.ts
 * @description Sorting of table rows by one column.
 */

/** The direction of a sort. */
export type SortDirection = "asc" | "desc";

/** A value a column can be sorted by. */
export type SortValue = string | number | null | undefined;

/** True for a value with nothing to sort by. */
function isBlank(value: SortValue): boolean {
  return value === null || value === undefined || value === "";
}

/** Compares two non-empty values: numbers by size, text by locale (numeric-aware). */
function compareValues(a: SortValue, b: SortValue, locale?: string): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), locale, { numeric: true, sensitivity: "base" });
}

/** A sorted copy of `rows`: empty values last in both directions, equal rows in their original order. */
export function sortRows<Row>(
  rows: readonly Row[],
  valueOf: (row: Row) => SortValue,
  direction: SortDirection,
  locale?: string,
): Row[] {
  const sign = direction === "asc" ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index, value: valueOf(row) }))
    .sort((a, b) => {
      if (isBlank(a.value) !== isBlank(b.value)) return isBlank(a.value) ? 1 : -1;
      const order = isBlank(a.value) ? 0 : compareValues(a.value, b.value, locale) * sign;
      return order || a.index - b.index;
    })
    .map(({ row }) => row);
}
