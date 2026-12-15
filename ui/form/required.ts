/**
 * @file required.ts
 * @description The required-field check of a form: which visible required fields are empty,
 * with the message to show under each, and which one to focus first.
 */

import { type Language, localize, type Localized, type UiStrings, uiStrings } from "../i18n/strings";
import { parseNumber } from "./parse";
import type { FieldSpec, FieldValue } from "./types";

/** True when nothing is entered or selected. */
export function isEmpty(spec: FieldSpec, value: FieldValue): boolean {
  if (Array.isArray(value)) return value.length === 0;
  if (spec.kind === "number") return parseNumber(value) === null;
  if (spec.kind === "switch") return value !== "true";
  return value.trim() === "";
}

/**
 * The message for an empty required field: the spec's own, or "Enter <label>." / "Select <label>."
 * (or "Select at least one <label>." for a checkbox/multi-choice list), in the given language (English by default).
 */
export function requiredMessage(spec: FieldSpec, strings: UiStrings = uiStrings.en): string {
  const language: Language = strings === uiStrings.fr ? "fr" : "en";
  if (spec.requiredMessage) return localize(spec.requiredMessage, language);
  const label = localize(spec.label, language);
  if (spec.kind === "checkboxes" || spec.kind === "multiChoice") return strings.selectAtLeastOne(label);
  return spec.kind === "select" || spec.kind === "lookup" ? strings.select(label) : strings.enter(label);
}

/** A required-field message that redraws in the current language when the user switches language. */
export function requiredError(spec: FieldSpec): Localized {
  return (language) => requiredMessage(spec, uiStrings[language]);
}

/** The outcome of the check: a message per missing field, in the order of the specs. */
export interface RequiredResult<Name extends string> {
  errors: Partial<Record<Name, string>>;
  /** The first missing field, to focus. */
  first: Name | undefined;
}

/**
 * Checks every visible required field. Hidden fields are skipped, so a conditional field is
 * required exactly when it is shown. Messages use the given language's strings (English by default).
 */
export function checkRequired<Name extends string>(
  specs: Record<Name, FieldSpec>,
  values: Record<Name, FieldValue>,
  isVisible: (name: Name) => boolean,
  strings: UiStrings = uiStrings.en,
): RequiredResult<Name> {
  const errors: Partial<Record<Name, string>> = {};
  let first: Name | undefined;
  for (const name of Object.keys(specs) as Name[]) {
    const spec = specs[name];
    if (!spec.required || !isVisible(name) || !isEmpty(spec, values[name])) continue;
    errors[name] = requiredMessage(spec, strings);
    first ??= name;
  }
  return { errors, first };
}

/** Moves the keyboard focus to a field's control (the first checkbox of a list). */
export function focusField(spec: FieldSpec): void {
  const id = spec.kind === "checkboxes" || spec.kind === "multiChoice" ? `${spec.id}-0` : spec.id;
  document.getElementById(id)?.focus();
}
