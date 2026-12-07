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
export type FieldSpec = TextSpec | NumberSpec | DateSpec | SelectSpec | CheckboxesSpec;

/** The empty value of a field: [] for a checkbox list, "" for everything else. */
export function emptyValue(spec: FieldSpec): FieldValue {
  return spec.kind === "checkboxes" ? [] : "";
}
