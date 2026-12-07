/**
 * @file Checks of relationships and alternate keys.
 */
import { allColumns, type Collected } from "../model/collect";
import type { Column } from "../columns";
import type { Schema } from "../model/define";
import type { Problems } from "./problem";

/** Tables whose records must never take others with them when deleted. */
const SYSTEM_PARENTS = new Set(["systemuser", "team", "businessunit"]);
/** Column kinds a key can use: text, whole number, decimal, date, lookup and choice. */
const KEY_KINDS = new Set(["text", "wholeNumber", "decimal", "date", "lookup", "choice"]);

/** Checks lookup targets and cascades, many-to-many tables, and keys. */
export function checkRelationships(schema: Schema, collected: Collected, problems: Problems): void {
  const parental = new Map<string, number>();
  for (const r of collected.oneToMany) {
    const path = `tables.${r.referencing.logicalName}.columns.${r.lookup.logicalName}`;
    if (r.referenced.kind === "unknown") {
      problems.error(
        path,
        `The lookup points to "${r.referenced.logicalName}", which is neither a table of the schema nor an existing table.`,
      );
      continue;
    }
    if (r.referenced.kind === "table" && !schema.tables.includes(r.referenced))
      problems.error(
        path,
        `The lookup points to "${r.referenced.logicalName}", which isn't listed in the schema's tables.`,
      );
    if (r.cascade !== "parental") continue;
    if (SYSTEM_PARENTS.has(r.referenced.logicalName))
      problems.error(
        path,
        `A parental lookup to ${r.referenced.logicalName} would delete these records with the ${r.referenced.logicalName}. Use "removeLink" or "restrict".`,
      );
    if (r.referenced.logicalName === r.referencing.logicalName)
      problems.error(path, 'A table can\'t be its own parent: use "removeLink" or "restrict".');
    parental.set(r.referencing.logicalName, (parental.get(r.referencing.logicalName) ?? 0) + 1);
  }
  for (const [table, count] of parental)
    if (count > 1)
      problems.error(`tables.${table}`, `A table can have only one parental lookup; this one has ${count}.`);

  for (const m of schema.manyToMany) {
    for (const t of [m.tableA, m.tableB])
      if (t.kind === "table" && !schema.tables.includes(t))
        problems.error(
          `relationships.${m.schemaName}`,
          `The table "${t.logicalName}" isn't listed in the schema's tables.`,
        );
  }

  for (const table of schema.tables) checkKeys(table.logicalName, allColumns(table), table.keys, problems);
}

/** Checks a table's alternate keys. */
function checkKeys(
  table: string,
  columns: readonly Column[],
  keys: readonly { code: string; columns: readonly string[] }[],
  problems: Problems,
): void {
  const at = `tables.${table}.keys`;
  if (keys.length > 10) problems.error(at, `A table can have at most 10 keys; this one has ${keys.length}.`);
  const sets = new Map<string, string>();
  for (const key of keys) {
    const path = `${at}.${key.code}`;
    if (key.columns.length < 1 || key.columns.length > 16) problems.error(path, "A key needs 1 to 16 columns.");
    let bytes = 0;
    for (const name of key.columns) {
      const column = columns.find((c) => c.logicalName === name);
      if (!column) {
        problems.error(path, `The key uses "${name.replace(/^\?/, "")}", which isn't a column of the table.`);
        continue;
      }
      if (!KEY_KINDS.has(column.kind)) problems.error(path, `A key can't use the ${column.kind} column "${name}".`);
      bytes += column.kind === "text" ? column.maxLength * 2 : 16;
    }
    if (bytes > 900)
      problems.error(
        path,
        `The key's columns take about ${bytes} bytes; Dataverse allows 900. Use shorter text columns.`,
      );
    const signature = [...key.columns].sort().join(",");
    const other = sets.get(signature);
    if (other) problems.error(path, `The key uses the same columns as the key "${other}".`);
    else sets.set(signature, key.code);
  }
}
