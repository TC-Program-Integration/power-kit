/**
 * @file Checks of choice options and status reasons: keys, numbers and values.
 */
import { allColumns, type Collected } from "../model/collect";
import { CHOICE_SET, choiceOptions, type ChoiceOption } from "../model/choices";
import type { Schema } from "../model/define";
import type { ValueStyle } from "../model/project";
import type { Problems } from "./problem";

/** Checks every choice set and every table's status reasons. */
export function checkChoices(schema: Schema, collected: Collected, problems: Problems): void {
  for (const set of collected.globalChoices) {
    const info = set[CHOICE_SET];
    checkOptions(`choices.${info.logicalName ?? ""}`, info.keys, choiceOptions(set), info.values, problems);
  }
  for (const table of schema.tables) {
    for (const column of allColumns(table)) {
      if ((column.kind !== "choice" && column.kind !== "multiChoice") || !(CHOICE_SET in column.set)) continue;
      const info = column.set[CHOICE_SET];
      if (info.kind === "local")
        checkOptions(
          `tables.${table.logicalName}.columns.${column.logicalName}`,
          info.keys,
          choiceOptions(column.set),
          info.values,
          problems,
        );
    }
    const status = table.statusReasons;
    if (!status) continue;
    const at = `tables.${table.logicalName}.status`;
    const keys = [...status.order.active, ...status.order.inactive];
    const options = [...Object.values<ChoiceOption>(status.active), ...Object.values<ChoiceOption>(status.inactive)];
    checkOptions(at, keys, options, status.values, problems);
    for (const key of keys)
      if (key === "Active" || key === "Inactive")
        problems.error(`${at}.${key}`, `"${key}" is a built-in status reason; give yours another name.`);
    for (const option of options)
      if (option.value === 1 || option.value === 2)
        problems.error(
          at,
          `The value ${option.value} belongs to a built-in status reason (Active is 1, Inactive is 2).`,
        );
  }
}

/** Checks the keys, numbers and values of one set of options. */
function checkOptions(
  path: string,
  keys: readonly string[],
  options: readonly ChoiceOption[],
  style: ValueStyle,
  problems: Problems,
): void {
  if (options.length === 0) problems.error(path, "A choice needs at least one option.");
  for (const key of keys)
    if (!/^[A-Z][A-Za-z0-9]*$/.test(key))
      problems.error(`${path}.${key}`, `The option key "${key}" must be PascalCase (code reads it as Set.${key}).`);
  const max = style === "prefixed" ? 9_999 : 2_147_483_647;
  const seen = new Set<number>();
  for (const [i, option] of options.entries()) {
    problems.range(
      `${path}.${keys[i] ?? i}`,
      option.n,
      0,
      max,
      style === "prefixed" ? "An option number (added to the prefix)" : "An option value",
    );
    if (seen.has(option.value)) problems.error(`${path}.${keys[i] ?? i}`, `The value ${option.value} is used twice.`);
    seen.add(option.value);
  }
}
