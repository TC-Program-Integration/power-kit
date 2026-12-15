/**
 * @file specs.ts
 * @description Short builders for field specs, including the Dataverse-backed ones: a choice or
 * Yes/No column (options from the column's metadata) and a lookup (the active records of a table).
 */

import { Metadata } from "../../core";
import type {
  CheckboxesSpec,
  DateSpec,
  DateTimeSpec,
  FileSpec,
  LookupSpec,
  MultiSelectSpec,
  NumberSpec,
  SelectSpec,
  SpecBase,
  SwitchSpec,
  TextSpec,
} from "./types";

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

/** A date-and-time field ("yyyy-mm-ddThh:mm"). */
export function dateTime(spec: SpecBase): DateTimeSpec {
  return { ...spec, kind: "datetime" };
}

/** A time-only field ("hh:mm"). */
export function time(spec: SpecBase): DateTimeSpec {
  return { ...spec, kind: "time" };
}

/** A standalone boolean switch toggle. */
export function toggle(spec: SpecBase): SwitchSpec {
  return { ...spec, kind: "switch" };
}

/** A Choice column as a select, options from the column's metadata. */
export function choice(
  spec: SpecBase & Pick<SelectSpec, "extraOptions"> & { table: string; column: string },
): SelectSpec {
  const { table, column, ...rest } = spec;
  return { ...rest, kind: "select", load: (language) => Metadata.columnOptions(table, column, language) };
}

/** A MultiSelectPicklist (Choices) column loaded from Dataverse metadata. */
export function multiChoice(spec: SpecBase & { table: string; column: string }): MultiSelectSpec {
  const { table, column, ...rest } = spec;
  return { ...rest, kind: "multiChoice", load: (language) => Metadata.columnOptions(table, column, language) };
}

/** A Yes/No column as a select (so "not answered" is possible), labels from metadata. */
export const yesNo = choice;

/** A lookup as a select of the table's active records, sorted by name. `filter` is an OData condition. */
export function lookup(spec: SpecBase & { table: string; filter?: string }): SelectSpec {
  const { table, filter, ...rest } = spec;
  return { ...rest, kind: "select", load: (language) => Metadata.recordOptions(table, filter, language) };
}

/** A searchable lookup picker backed by Xrm.Utility.lookupObjects / RecordPicker for large tables. */
export function lookupPicker(spec: SpecBase & Omit<LookupSpec, "kind">): LookupSpec {
  return { ...spec, kind: "lookup" };
}

/** One checkbox per active record of a table (e.g. the records of an N:N relationship). */
export function checkboxes(spec: SpecBase & { table: string; filter?: string }): CheckboxesSpec {
  const { table, filter, ...rest } = spec;
  return { ...rest, kind: "checkboxes", load: (language) => Metadata.recordOptions(table, filter, language) };
}

/** A file upload field paired with Dataverse File columns. */
export function fileUpload(spec: SpecBase & Omit<FileSpec, "kind">): FileSpec {
  return { ...spec, kind: "file" };
}
