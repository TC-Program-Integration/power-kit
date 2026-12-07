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
