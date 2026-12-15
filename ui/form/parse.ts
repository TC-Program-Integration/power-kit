/**
 * @file parse.ts
 * @description Turns what the controls hold (text) into the typed values the rules and the
 * payload use. Pure functions.
 */

/** "12.5" → 12.5; "" or text that is not a number → null. */
export function parseNumber(raw: string): number | null {
  if (raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isNaN(value) ? null : value;
}

/** A choice's option value → the number, or null when empty. */
export function parseChoice(raw: string): number | null {
  return parseNumber(raw);
}

/** "true" / "false" → boolean; anything else (empty, "Not Applicable") → null. */
export function parseYesNo(raw: string): boolean | null {
  if (raw === "true") return true;
  if (raw === "false") return false;
  return null;
}

/** A lookup's record id, or null when empty. */
export function parseId(raw: string): string | null {
  return raw === "" ? null : raw;
}

/** A date input's "yyyy-mm-dd", or null when empty. */
export function parseDate(raw: string): string | null {
  return raw === "" ? null : raw;
}

/** A datetime-local or time input's value, or null when empty. */
export function parseDateTime(raw: string): string | null {
  return raw.trim() === "" ? null : raw.trim();
}

/** A switch field's value ("true" → true, anything else → false). */
export function parseSwitch(raw: string): boolean {
  return raw === "true";
}

/** Parses a Dataverse MultiSelectPicklist comma-separated string (e.g. "1, 9") into string option values. */
export function parseMultiChoice(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Formats selected multi-choice option values into Dataverse's comma-separated Web API string, or null when empty. */
export function formatMultiChoice(values: readonly string[]): string | null {
  const clean = values.map((v) => v.trim()).filter(Boolean);
  return clean.length > 0 ? clean.join(",") : null;
}
