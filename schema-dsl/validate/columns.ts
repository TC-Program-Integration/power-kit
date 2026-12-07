/**
 * @file Checks of column options: lengths, ranges, precisions, sizes, autonumber patterns, defaults.
 */
import { allColumns } from "../model/collect";
import { CHOICE_SET, choiceOptions } from "../model/choices";
import type { Column } from "../columns";
import type { Schema } from "../model/define";
import type { Problems } from "./problem";

const INT32 = 2_147_483_647;
/** Largest precision of each number kind: decimal 0–10, currency 0–4, floating point 0–5. */
const PRECISION: Record<string, number> = { decimal: 10, money: 4, float: 5 };

/** Checks every column's options. */
export function checkColumns(schema: Schema, problems: Problems): void {
  for (const table of schema.tables) {
    const at = `tables.${table.logicalName}`;
    if ((table.primary.kind as string) !== "text")
      problems.error(`${at}.primary`, "The primary column must be a single line of text.");
    for (const column of allColumns(table)) checkColumn(`${at}.columns.${column.logicalName}`, column, problems);
    const primaries = Object.values(table.columns).filter((c) => c.kind === "image" && c.primary);
    if (primaries.length > 1)
      problems.error(`${at}.columns`, "Only one image column can be the table's picture (primary: true).");
  }
}

/** Checks one column. */
function checkColumn(path: string, column: Column, problems: Problems): void {
  switch (column.kind) {
    case "text":
      problems.range(`${path}.maxLength`, column.maxLength, 1, 4000, "The maximum length");
      if (column.autonumber !== undefined)
        checkAutonumber(`${path}.autonumber`, column.autonumber, column.format, problems);
      break;
    case "memo":
      problems.range(`${path}.maxLength`, column.maxLength, 1, 1_048_576, "The maximum length");
      break;
    case "wholeNumber":
      problems.range(`${path}.min`, column.min, -INT32 - 1, INT32, "The minimum");
      problems.range(`${path}.max`, column.max, -INT32 - 1, INT32, "The maximum");
      minMax(path, column.min, column.max, problems);
      break;
    case "decimal":
    case "money":
    case "float":
      problems.range(`${path}.precision`, column.precision, 0, PRECISION[column.kind] ?? 0, "The precision");
      minMax(path, column.min, column.max, problems);
      break;
    case "file":
      problems.range(`${path}.maxSizeKb`, column.maxSizeKb, 1, 10_485_760, "The largest file size (KB)");
      checkNotSearchable(path, column, problems);
      break;
    case "image":
      problems.range(`${path}.maxSizeKb`, column.maxSizeKb, 1, 30_720, "The largest image size (KB)");
      checkNotSearchable(path, column, problems);
      break;
    case "choice":
    case "multiChoice":
      if (
        column.default !== undefined &&
        CHOICE_SET in column.set &&
        !choiceOptions(column.set).some((o) => o.value === column.default)
      )
        problems.error(`${path}.default`, `The default ${column.default} isn't one of the choice's values.`);
      break;
    default:
      break;
  }
}

/** Errors when a file or image column is searchable: Dataverse never allows it in Advanced find. */
function checkNotSearchable(path: string, column: Column, problems: Problems): void {
  if (column.searchable)
    problems.error(
      `${path}.searchable`,
      "File and image columns can't be searchable in Dataverse: remove searchable or set it to false.",
    );
}

/** Errors when min is above max. */
function minMax(path: string, min: number | undefined, max: number | undefined, problems: Problems): void {
  if (min !== undefined && max !== undefined && min > max)
    problems.error(path, `The minimum (${min}) is above the maximum (${max}).`);
}

/**
 * Checks an autonumber pattern: exactly one {SEQNUM:n}, {RANDSTRING:1-6} and {DATETIMEUTC:format}
 * placeholders only, on a plain text column. Dataverse only rejects a bad pattern on the first save.
 */
function checkAutonumber(path: string, pattern: string, format: string, problems: Problems): void {
  if (format !== "text") problems.error(path, "An autonumber needs the text format.");
  const tokens = [...pattern.matchAll(/\{([^}]*)\}/g)].map((m) => m[1]);
  const seq = tokens.filter((t) => /^SEQNUM:[1-9][0-9]?$/.test(t)).length;
  if (seq !== 1) problems.error(path, `The autonumber "${pattern}" needs exactly one {SEQNUM:n}.`);
  for (const token of tokens) {
    if (/^SEQNUM:[1-9][0-9]?$/.test(token) || /^DATETIMEUTC:.+$/.test(token)) continue;
    const rand = /^RANDSTRING:([0-9]+)$/.exec(token);
    if (rand && Number(rand[1]) >= 1 && Number(rand[1]) <= 6) continue;
    problems.error(
      path,
      `The autonumber placeholder {${token}} isn't valid: use {SEQNUM:n}, {RANDSTRING:1-6} or {DATETIMEUTC:format}.`,
    );
  }
}
