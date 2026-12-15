/**
 * @file exportCsv.ts
 * @description Pure RFC 4180 CSV serializer (with UTF-8 BOM for Excel French accented characters
 * and spreadsheet formula-injection protection) for exporting bilingual tables.
 */

/** One column descriptor for CSV export. */
export interface CsvColumn<Row> {
  header: string;
  value: (row: Row) => string | number | boolean | null | undefined;
}

/** Options for toCsv. */
export interface CsvOptions {
  /** Prepend UTF-8 BOM (`\uFEFF`) so Excel opens accented French text cleanly. Default true. */
  bom?: boolean;
  /** Column delimiter. Default ",". */
  delimiter?: string;
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/** Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula prefixes. */
function escapeCell(raw: string | number | boolean | null | undefined, delimiter: string): string {
  if (raw === null || raw === undefined) return "";
  let text = String(raw);
  if (FORMULA_PREFIX.test(text)) text = `'${text}`;
  const needsQuotes = text.includes(delimiter) || text.includes('"') || text.includes("\n") || text.includes("\r");
  return needsQuotes ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Serializes `rows` into an RFC 4180 CSV string with optional UTF-8 BOM. */
export function toCsv<Row>(columns: readonly CsvColumn<Row>[], rows: readonly Row[], options: CsvOptions = {}): string {
  const delimiter = options.delimiter ?? ",";
  const bom = options.bom ?? true;
  const headerLine = columns.map((c) => escapeCell(c.header, delimiter)).join(delimiter);
  const bodyLines = rows.map((row) => columns.map((c) => escapeCell(c.value(row), delimiter)).join(delimiter));
  return `${bom ? "\uFEFF" : ""}${[headerLine, ...bodyLines].join("\r\n")}`;
}
