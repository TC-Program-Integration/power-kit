/**
 * @file Checks of forms and views: the table they belong to, their columns, names and texts.
 */
import type { Schema } from "../model/define";
import type { Form } from "../model/form";
import type { Table } from "../model/table";
import type { View } from "../model/view";
import { duplicates, type Problems } from "./problem";

/** Longest form and view names. Conservative, like the table names. */
const MAX_NAME = 50;
/** Widest view column, in pixels. Conservative. */
const MAX_WIDTH = 1000;

/** Checks every form and view of a schema. */
export function checkFormsViews(schema: Schema, problems: Problems): void {
  const prefix = schema.project.publisher.prefix;
  const shape = new RegExp(`^${prefix}_[A-Za-z][A-Za-z0-9_]*$`);
  const tables = schema.tables;

  /** The checks both kinds share; false when the table is wrong, so its columns are not checked. */
  const checkItem = (item: Form | View, path: string, what: string): boolean => {
    if (!shape.test(item.schemaName))
      problems.error(
        path,
        `The ${what} name "${item.schemaName}" must start with "${prefix}_" followed by letters, digits or underscores.`,
      );
    if (item.schemaName.length > MAX_NAME)
      problems.error(path, `The ${what} name "${item.schemaName}" is longer than ${MAX_NAME} characters.`);
    problems.label(`${path}.display`, item.display, `The ${what}'s name`);
    problems.label(`${path}.description`, item.description, `The ${what}'s description`);
    if (!tables.includes(item.table)) {
      problems.error(
        `${path}.table`,
        `The ${what} belongs to "${item.table.logicalName}", which isn't listed in the schema's tables.`,
      );
      return false;
    }
    return true;
  };
  /** Reports a column that isn't one of the table's. */
  const checkColumn = (path: string, table: Table, column: string) => {
    if (column.startsWith("?"))
      problems.error(path, `The table "${table.logicalName}" has no column with the code name "${column.slice(1)}".`);
  };

  duplicates(
    problems,
    schema.forms.map((f) => ({ path: `forms.${f.schemaName}`, name: f.schemaName })),
    "The form name",
  );
  for (const f of schema.forms) {
    const path = `forms.${f.schemaName}`;
    const ok = checkItem(f, path, "form");
    if (f.tabs.length === 0) problems.error(`${path}.tabs`, "A form needs at least one tab.");
    for (const [t, tab] of f.tabs.entries()) {
      problems.label(`${path}.tabs.${t}.display`, tab.display, "The tab's name");
      if (tab.sections.length === 0) problems.error(`${path}.tabs.${t}`, "A tab needs at least one section.");
      for (const [s, section] of tab.sections.entries()) {
        const at = `${path}.tabs.${t}.sections.${s}`;
        problems.label(`${at}.display`, section.display, "The section's name");
        if (section.columns.length === 0) problems.error(at, "A section needs at least one column.");
        if (ok) for (const column of section.columns) checkColumn(at, f.table, column);
      }
    }
  }

  duplicates(
    problems,
    schema.views.map((v) => ({ path: `views.${v.schemaName}`, name: v.schemaName })),
    "The view name",
  );
  const defaults = new Map<string, string>();
  for (const v of schema.views) {
    const path = `views.${v.schemaName}`;
    const ok = checkItem(v, path, "view");
    if (v.columns.length === 0) problems.error(`${path}.columns`, "A view needs at least one column.");
    duplicates(
      problems,
      v.columns.map((c) => ({ path: `${path}.columns`, name: c.column })),
      "The view column",
    );
    for (const c of v.columns) {
      problems.range(`${path}.columns.${c.column}`, c.width, 1, MAX_WIDTH, "The column's width");
      if (ok) checkColumn(`${path}.columns`, v.table, c.column);
    }
    if (ok) for (const s of v.sortBy) checkColumn(`${path}.sortBy`, v.table, s.column);
    if (ok) for (const f of v.filter) checkColumn(`${path}.filter`, v.table, f.column);
    if (v.isDefault && ok) {
      const first = defaults.get(v.table.logicalName);
      if (first) problems.error(path, `"${first}" is already the default view of "${v.table.logicalName}".`);
      else defaults.set(v.table.logicalName, v.schemaName);
    }
  }
}
