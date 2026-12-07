/**
 * @file aggregate.ts
 * @description Turns records into chart input: counts or sums per group.
 */

/** Chart input: one label and one number per group. */
export interface Series {
  labels: string[];
  data: number[];
}

/** The group a row belongs to; an empty value is grouped as `emptyLabel` (default "(none)"). */
function groupOf<Row>(row: Row, key: keyof Row, emptyLabel: string): string {
  const value = row[key];
  return value === null || value === undefined || value === "" ? emptyLabel : String(value);
}

/** The number of rows per value of `key`, in order of first appearance. */
export function countBy<Row>(rows: readonly Row[], key: keyof Row, emptyLabel = "(none)"): Series {
  return sumBy(rows, key, () => 1, emptyLabel);
}

/** The sum of `amount(row)` per value of `key`, in order of first appearance. */
export function sumBy<Row>(
  rows: readonly Row[],
  key: keyof Row,
  amount: (row: Row) => number,
  emptyLabel = "(none)",
): Series {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const group = groupOf(row, key, emptyLabel);
    totals.set(group, (totals.get(group) ?? 0) + amount(row));
  }
  return { labels: [...totals.keys()], data: [...totals.values()] };
}
