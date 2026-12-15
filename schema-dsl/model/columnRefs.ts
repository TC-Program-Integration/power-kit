/**
 * @file Column references of forms and views.
 * @description A form or view names a table's columns by the code name the table uses. The builders turn
 * a code into the column's logical name; a code the table doesn't have becomes "?code", which validate() reports.
 */
import type { Table } from "./table";

/** The logical name of the column a code stands for ("primary" is the primary column), or "?code". */
export function columnLogicalName(table: Table, code: string): string {
  if (code === "primary") return table.primary.logicalName;
  const byCode: Partial<Record<string, { logicalName: string }>> = table.columns;
  return byCode[code]?.logicalName ?? `?${code}`;
}
