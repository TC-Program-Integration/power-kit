/**
 * @file Checks of names: prefix, shape, length, duplicates and clashes with names Dataverse makes.
 */
import { allColumns, type Collected } from "../model/collect";
import { CHOICE_SET } from "../model/choices";
import type { Schema } from "../model/define";
import { duplicates, type Problems } from "./problem";

/** Longest table and column names. Conservative: the build is stricter than Dataverse. */
const MAX_NAME = 50;
/** Longest relationship and key names. */
const MAX_LONG_NAME = 100;

/** Checks every name the schema creates. */
export function checkNames(schema: Schema, collected: Collected, problems: Problems): void {
  const prefix = schema.project.publisher.prefix;
  const shape = new RegExp(`^${prefix}_[A-Za-z][A-Za-z0-9_]*$`);
  const check = (path: string, name: string, what: string, max = MAX_NAME) => {
    if (!shape.test(name))
      problems.error(
        path,
        `${what} "${name}" must start with "${prefix}_" followed by letters, digits or underscores.`,
      );
    if (name.length > max) problems.error(path, `${what} "${name}" is longer than ${max} characters.`);
  };

  duplicates(
    problems,
    schema.tables.map((t) => ({ path: `tables.${t.logicalName}`, name: t.logicalName })),
    "The table name",
  );
  for (const table of schema.tables) {
    const at = `tables.${table.logicalName}`;
    check(at, table.schemaName, "The table name");
    if (table.previously?.toLowerCase() === table.logicalName)
      problems.error(`${at}.previously`, "previously names the table itself.");
    const columns = allColumns(table);
    duplicates(
      problems,
      columns.map((c) => ({ path: `${at}.columns.${c.logicalName}`, name: c.logicalName })),
      "The column name",
    );
    const own = new Set(columns.map((c) => c.logicalName));
    for (const column of columns) {
      const path = `${at}.columns.${column.logicalName}`;
      check(path, column.schemaName, "The column name");
      if (column.previously?.toLowerCase() === column.logicalName)
        problems.error(`${path}.previously`, "previously names the column itself.");
      for (const made of madeBy(column.kind, column.logicalName))
        if (own.has(made))
          problems.error(
            path,
            `Dataverse adds a column "${made}" for this ${column.kind} column, which clashes with another column.`,
          );
    }
    for (const key of table.keys) check(`${at}.keys.${key.code}`, key.schemaName, "The key name", MAX_LONG_NAME);
  }
  duplicates(problems, tableKeys(schema), "The key name");

  const sets = collected.globalChoices.map((s) => s[CHOICE_SET]);
  for (const set of sets) check(`choices.${set.logicalName ?? ""}`, set.schemaName ?? "", "The choice name");
  duplicates(
    problems,
    sets.map((s) => ({ path: `choices.${s.logicalName ?? ""}`, name: s.logicalName ?? "" })),
    "The choice name",
  );
  for (const existing of collected.existingChoices)
    if (sets.some((s) => s.logicalName === existing.logicalName))
      problems.error(
        `choices.${existing.logicalName}`,
        `"${existing.logicalName}" is declared both as an existing choice and as one of the schema's own.`,
      );

  const relationships = [
    ...collected.oneToMany.map((r) => ({ path: `relationships.${r.schemaName}`, name: r.schemaName })),
    ...collected.customers.flatMap((c) =>
      [c.account, c.contact].map((name) => ({ path: `relationships.${name}`, name })),
    ),
    ...schema.manyToMany.map((m) => ({ path: `relationships.${m.schemaName}`, name: m.schemaName })),
  ];
  for (const r of relationships) check(r.path, r.name, "The relationship name", MAX_LONG_NAME);
  duplicates(problems, relationships, "The relationship name");
  for (const m of schema.manyToMany)
    check(`relationships.${m.schemaName}.intersect`, m.intersect, "The intersect table name");
}

/** The columns Dataverse adds next to a column of this kind. */
function madeBy(kind: string, logical: string): string[] {
  if (kind === "lookup" || kind === "customer") return [`${logical}name`, `${logical}yominame`];
  if (kind === "money") return [`${logical}_base`];
  if (kind === "image") return [`${logical}id`, `${logical}_url`, `${logical}_timestamp`];
  return [];
}

/** Every key with its path. */
function tableKeys(schema: Schema): { path: string; name: string }[] {
  return schema.tables.flatMap((t) =>
    t.keys.map((k) => ({ path: `tables.${t.logicalName}.keys.${k.code}`, name: k.schemaName })),
  );
}
