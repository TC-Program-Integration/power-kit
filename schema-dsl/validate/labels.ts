/**
 * @file Checks that every text shown to people exists in English and French.
 */
import { allColumns, type Collected } from "../model/collect";
import { CHOICE_SET, choiceOptions } from "../model/choices";
import type { Schema } from "../model/define";
import type { Problems } from "./problem";

/** Checks the labels and descriptions of tables, columns, choices, keys and relationships. */
export function checkLabels(schema: Schema, collected: Collected, problems: Problems): void {
  for (const table of schema.tables) {
    const at = `tables.${table.logicalName}`;
    problems.label(`${at}.display`, table.display, "The table's name");
    problems.label(`${at}.plural`, table.plural, "The table's plural name");
    problems.label(`${at}.description`, table.description, "The table's description");
    for (const column of allColumns(table)) {
      const path = `${at}.columns.${column.logicalName}`;
      problems.label(`${path}.display`, column.display, "The column's name");
      problems.label(`${path}.description`, column.description, "The column's description");
      if (column.kind === "yesNo") {
        problems.label(`${path}.yes`, column.yes, "The yes label");
        problems.label(`${path}.no`, column.no, "The no label");
      }
      if (column.kind === "lookup") problems.label(`${path}.menu`, column.menu, "The related list label");
      // A global choice's options are checked once, with the choice
      if (
        (column.kind === "choice" || column.kind === "multiChoice") &&
        CHOICE_SET in column.set &&
        column.set[CHOICE_SET].kind === "local"
      )
        for (const [i, option] of choiceOptions(column.set).entries()) {
          problems.label(`${path}.options.${i}`, option.label, "The option's label");
          problems.label(`${path}.options.${i}.description`, option.description, "The option's description");
        }
    }
    for (const key of table.keys) problems.label(`${at}.keys.${key.code}`, key.display, "The key's name");
    const status = table.statusReasons;
    if (status) {
      problems.label(`${at}.status.stateLabels.active`, status.stateLabels.active, "The Active state label");
      problems.label(`${at}.status.stateLabels.inactive`, status.stateLabels.inactive, "The Inactive state label");
      for (const [key, option] of [...Object.entries(status.active), ...Object.entries(status.inactive)])
        problems.label(`${at}.status.${key}`, option.label, "The status reason's label");
    }
  }
  for (const set of collected.globalChoices) {
    const info = set[CHOICE_SET];
    const at = `choices.${info.logicalName ?? ""}`;
    problems.label(`${at}.display`, info.display, "The choice's name");
    problems.label(`${at}.description`, info.description, "The choice's description");
    for (const [i, option] of choiceOptions(set).entries()) {
      problems.label(`${at}.options.${i}`, option.label, "The option's label");
      problems.label(`${at}.options.${i}.description`, option.description, "The option's description");
    }
  }
  for (const m of schema.manyToMany) {
    problems.label(`relationships.${m.schemaName}.menuA`, m.menuA, "The related list label");
    problems.label(`relationships.${m.schemaName}.menuB`, m.menuB, "The related list label");
  }
}
