/**
 * @file strings.ts
 * @description The UI kit's own text in English and French (buttons, pagination, validation
 * messages, the record picker). Text that depends on the language is a function of it, so it
 * can be drawn again when the user switches language.
 */

/** The languages the UI kit is written in. */
export type Language = "en" | "fr";

/** Text written in both official languages. */
export interface BilingualText {
  readonly en: string;
  readonly fr: string;
}

/** Text that can be redrawn in the current language: a plain string, an `{ en, fr }` pair, or a function of the language. */
export type Localized = string | BilingualText | ((language: Language) => string);

/** The text for a Localized value in one language. */
export function localize(text: Localized, language: Language): string {
  if (typeof text === "string") return text;
  if (typeof text === "function") return text(language);
  return text[language];
}

/** "Due date" → "due date", but "TAN number" stays "TAN number". */
const sentenceCase = (label: string) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

/** Every piece of text the UI kit shows itself, in one language. */
export interface UiStrings {
  /** Shown while data loads. */
  loading: string;
  /** Placeholder of a select with nothing chosen. */
  selectOption: string;
  /** Shown when a select or list has no choices. */
  noOptions: string;
  /** Shown in an empty panel. */
  nothingToShow: string;
  cancel: string;
  close: string;
  save: string;
  /** Save button while the save runs. */
  saving: string;
  /** Status after a successful save. */
  saved: string;
  /** Status after a failed save, with the error. */
  saveFailed: (error: string) => string;
  /** Message when the page cannot load, with the error. */
  loadFailed: (error: string) => string;
  /** Label of the link that opens a record. */
  openRecord: string;
  /** Button that fills a form with sample data. */
  fillTestData: string;
  /** Message for an empty required field. */
  enter: (label: string) => string;
  /** Message for a required select with nothing chosen. */
  select: (label: string) => string;
  /** Message for a required checkbox list with nothing ticked. */
  selectAtLeastOne: (label: string) => string;
  /** Accessible name of the pagination bar. */
  pagination: string;
  /** Previous page button. */
  previous: string;
  /** Next page button. */
  next: string;
  /** Row range shown with the total, e.g. "1-10 of 25". */
  range: (first: number, last: number, total: number) => string;
  /** Page position, e.g. "page 2 of 5". */
  pageOf: (page: number, count: number) => string;
  /** Checkbox that selects every row of a table. */
  selectAll: string;
  /** Checkbox that selects one row, named by its id. */
  selectRow: (id: string) => string;
  /** Title of the record picker. */
  pickerTitle: (noun: string, article: string) => string;
  /** Prompt inside the record picker. */
  pickerSelect: (noun: string, article: string) => string;
  /** Accessible name of the picker's search box. */
  pickerSearchLabel: (noun: string) => string;
  /** Placeholder of the picker's search box. */
  pickerPlaceholder: string;
  /** Search button. */
  search: string;
  /** Shown when a search finds nothing. */
  noMatches: string;
  /** Name used for a record that has no name. */
  unnamedRecord: string;
  /** The word for one record, used in the picker's wording. */
  record: string;
  /** Link to see more results. */
  moreResults: string;
  /** Accessible name of the language switch. */
  languageLabel: string;
  /** Name of the language the switch changes to. */
  otherLanguage: string;
}

/** Every UI kit text, by language. */
export const uiStrings: Record<Language, UiStrings> = {
  en: {
    loading: "Loading...",
    selectOption: "Select an option",
    noOptions: "No options found.",
    nothingToShow: "Nothing to show.",
    cancel: "Cancel",
    close: "Close",
    save: "Save",
    saving: "Saving...",
    saved: "Saved.",
    saveFailed: (error) => `Saving failed: ${error}`,
    loadFailed: (error) => `The page could not load: ${error}`,
    openRecord: "Open the record",
    fillTestData: "Fill with test data",
    enter: (label) => `Enter ${sentenceCase(label)}.`,
    select: (label) => `Select ${sentenceCase(label)}.`,
    selectAtLeastOne: (label) => `Select at least one ${sentenceCase(label)}.`,
    pagination: "Pagination",
    previous: "Previous",
    next: "Next",
    range: (first, last, total) => (total === 0 ? "0 of 0" : `${first}-${last} of ${total}`),
    pageOf: (page, count) => `page ${page} of ${count}`,
    selectAll: "Select all",
    selectRow: (id) => `Select ${id}`,
    pickerTitle: (noun, article) => `Choose ${article} ${noun}`,
    pickerSelect: (noun, article) => `Select ${article} ${noun} to continue.`,
    pickerSearchLabel: (noun) => `Search ${noun} records`,
    pickerPlaceholder: "Search by name",
    search: "Search",
    noMatches: "No matching records found.",
    unnamedRecord: "Unnamed record",
    record: "record",
    moreResults: "More results",
    languageLabel: "Language",
    otherLanguage: "Français",
  },
  fr: {
    loading: "Chargement…",
    selectOption: "Sélectionnez une option",
    noOptions: "Aucune option trouvée.",
    nothingToShow: "Rien à afficher.",
    cancel: "Annuler",
    close: "Fermer",
    save: "Enregistrer",
    saving: "Enregistrement…",
    saved: "Enregistré.",
    saveFailed: (error) => `Échec de l’enregistrement : ${error}`,
    loadFailed: (error) => `La page n’a pas pu être chargée : ${error}`,
    openRecord: "Ouvrir l’enregistrement",
    fillTestData: "Remplir avec des données d’essai",
    enter: (label) => `Veuillez remplir le champ « ${label} ».`,
    select: (label) => `Veuillez sélectionner une option pour « ${label} ».`,
    selectAtLeastOne: (label) => `Veuillez sélectionner au moins une option pour « ${label} ».`,
    pagination: "Pagination",
    previous: "Précédent",
    next: "Suivant",
    range: (first, last, total) => (total === 0 ? "0 sur 0" : `${first}-${last} sur ${total}`),
    pageOf: (page, count) => `page ${page} sur ${count}`,
    selectAll: "Tout sélectionner",
    selectRow: (id) => `Sélectionner ${id}`,
    pickerTitle: (noun) => `Sélectionner : ${noun}`,
    pickerSelect: (noun) => `Sélectionnez un élément (${noun}) pour continuer.`,
    pickerSearchLabel: (noun) => `Rechercher : ${noun}`,
    pickerPlaceholder: "Rechercher par nom",
    search: "Rechercher",
    noMatches: "Aucun enregistrement correspondant.",
    unnamedRecord: "Enregistrement sans nom",
    record: "enregistrement",
    moreResults: "Plus de résultats",
    languageLabel: "Langue",
    otherLanguage: "English",
  },
};
