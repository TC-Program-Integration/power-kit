/**
 * @file Labels in both official languages.
 * @description Every name and description the schema shows to people is written in English and
 * French: the type requires both, so a missing translation is a type error, not a surprise in the app.
 */

/** A text shown to people, in English and French. */
export interface Label {
  readonly en: string;
  readonly fr: string;
}

/** The language codes (LCID) the two texts of a label are stored under. */
export interface Languages {
  readonly en: number;
  readonly fr: number;
}

/** English (United States) and French (France), the languages Dataverse environments usually have. */
export const DEFAULT_LANGUAGES: Languages = { en: 1033, fr: 1036 };

/** A label keyed by language code, as dist/schema.json stores it: { "1033": "…", "1036": "…" }. */
export type LabelJson = Record<string, string>;

/** Turns a label into its JSON form for the given languages. */
export function labelJson(label: Label, languages: Languages): LabelJson {
  return { [String(languages.en)]: label.en, [String(languages.fr)]: label.fr };
}
