/**
 * @file types.ts
 * @description What a form field is, as plain data: a spec per field (id, label, kind and its
 * options). The page declares its specs once; the field components render them and the required
 * check reads them, so the two cannot drift apart.
 */

import type { Language, Localized } from "../i18n/strings";

/** What a field holds: the raw text of an input or select, or the ticked ids of a checkbox list. */
export type FieldValue = string | string[];

/** One choice of a select or checkbox list. */
export interface Option {
  value: string;
  label: string;
}

/** An extra option added to a select in code, whose label can be plain or localized. */
export interface ExtraOption {
  value: string;
  label: Localized;
}

/** What every field spec has. */
export interface SpecBase {
  /** Unique on the page; also the control's id (browser tests use `#<id>`). */
  id: string;
  label: Localized;
  required?: boolean;
  /** A short help line under the label. */
  hint?: Localized;
  /** Replaces "Enter <label>." / "Select <label>." when a required field is empty. */
  requiredMessage?: Localized;
  placeholder?: Localized;
  /** Shown but not editable (a select is disabled instead). */
  readOnly?: boolean;
}

/** A single-line input, or a text area when `rows` is set. */
export interface TextSpec extends SpecBase {
  kind: "text";
  type?: "text" | "email";
  maxLength?: number;
  rows?: number;
}

/** A number input; its value is the typed text, parsed with parseNumber. */
export interface NumberSpec extends SpecBase {
  kind: "number";
  min?: number;
  step?: number;
}

/** A date input; its value is "yyyy-mm-dd" or "". */
export interface DateSpec extends SpecBase {
  kind: "date";
}

/** A date-and-time ("yyyy-mm-ddThh:mm") or time ("hh:mm") input. */
export interface DateTimeSpec extends SpecBase {
  kind: "datetime" | "time";
}

/** A boolean switch toggle; its value is "true" or "false". */
export interface SwitchSpec extends SpecBase {
  kind: "switch";
}

/** A Dataverse MultiSelectPicklist (Choices) field; value is an array of selected option values. */
export interface MultiSelectSpec extends SpecBase {
  kind: "multiChoice";
  /** Loads the options, optionally in the given language. */
  load: (language?: Language) => Promise<Option[]>;
}

/** A file upload field; value is the chosen filename (or "") while the File is delivered via onFile. */
export interface FileSpec extends SpecBase {
  kind: "file";
  /** Comma-separated MIME types or extensions, e.g. ".pdf,.docx". */
  accept?: string;
  /** Maximum file size in bytes (defaults to 128 MB Dataverse single-request limit). */
  maxBytes?: number;
}

/** A searchable lookup field backed by Xrm.Utility.lookupObjects / RecordPicker. */
export interface LookupSpec extends SpecBase {
  kind: "lookup";
  /** Target Dataverse table logical name. */
  table: string;
  /** Allow picking multiple records. Default false. */
  multiple?: boolean;
}

/** A select whose options come from Dataverse (a choice, a Yes/No column or a lookup table). */
export interface SelectSpec extends SpecBase {
  kind: "select";
  /** Loads the options, optionally in the given language. */
  load: (language?: Language) => Promise<Option[]>;
  /** Added after the loaded options, e.g. { value: "na", label: { en: "Not applicable", fr: "Sans objet" } }. */
  extraOptions?: ExtraOption[];
}

/** One checkbox per option loaded from Dataverse; the value is the ticked ids. */
export interface CheckboxesSpec extends SpecBase {
  kind: "checkboxes";
  load: (language?: Language) => Promise<Option[]>;
}

/** Any field spec; `kind` tells them apart. */
export type FieldSpec =
  | TextSpec
  | NumberSpec
  | DateSpec
  | DateTimeSpec
  | SwitchSpec
  | SelectSpec
  | CheckboxesSpec
  | MultiSelectSpec
  | FileSpec
  | LookupSpec;

/** The empty value of a field: [] for multi-value lists, "false" for a switch, "" for everything else. */
export function emptyValue(spec: FieldSpec): FieldValue {
  if (spec.kind === "checkboxes" || spec.kind === "multiChoice") return [];
  if (spec.kind === "switch") return "false";
  return "";
}
