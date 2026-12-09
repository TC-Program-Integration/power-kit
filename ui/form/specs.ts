/**
 * @file specs.ts
 * @description Short builders for field specs, including the Dataverse-backed ones: a choice or
 * Yes/No column (options from the column's metadata) and a lookup (the active records of a table).
 */

import { Metadata } from "../../core";
import type { CheckboxesSpec, DateSpec, NumberSpec, SelectSpec, SpecBase, TextSpec } from "./types";

/** A single-line text field, or a multi-line one with `rows`. */
export function text(spec: SpecBase & Omit<TextSpec, "kind">): TextSpec {
  return { ...spec, kind: "text" };
}

/** A number field. */
export function number(spec: SpecBase & Omit<NumberSpec, "kind">): NumberSpec {
  return { ...spec, kind: "number" };
}

/** A date field. */
export function date(spec: SpecBase): DateSpec {
  return { ...spec, kind: "date" };
}

/** A Choice column as a select, options from the column's metadata. */
export function choice(
  spec: SpecBase & Pick<SelectSpec, "extraOptions"> & { table: string; column: string },
): SelectSpec {
  const { table, column, ...rest } = spec;
  return { ...rest, kind: "select", load: (language) => Metadata.columnOptions(table, column, language) };
}

/** A Yes/No column as a select (so "not answered" is possible), labels from metadata. */
export const yesNo = choice;

/** A lookup as a select of the table's active records, sorted by name. `filter` is an OData condition. */
export function lookup(spec: SpecBase & { table: string; filter?: string }): SelectSpec {
  const { table, filter, ...rest } = spec;
  return { ...rest, kind: "select", load: (language) => Metadata.recordOptions(table, filter, language) };
}

/** One checkbox per active record of a table (e.g. the records of an N:N relationship). */
export function checkboxes(spec: SpecBase & { table: string; filter?: string }): CheckboxesSpec {
  const { table, filter, ...rest } = spec;
  return { ...rest, kind: "checkboxes", load: (language) => Metadata.recordOptions(table, filter, language) };
}
