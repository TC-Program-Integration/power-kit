/**
 * @file strings.ts
 * @description The text of the settings dialog, in English and French. Part of the kit's own text, apart from
 * i18n/strings.ts, which has no room left for it.
 */

import { useLanguage } from "../i18n/language";

/** The settings text, in one language. */
export interface PreferenceStrings {
  /** The gear button's name, and the dialog's title. */
  open: string;
  title: string;
  close: string;
  language: string;
  /** The names of the languages, each in its own language. */
  languages: { en: string; fr: string };
  theme: string;
  themes: { system: string; light: string; dark: string };
  accessibility: string;
  motion: string;
  motions: { system: string; reduced: string; off: string };
  motionHelp: string;
  contrast: string;
  contrasts: { system: string; standard: string; high: string };
  focus: string;
  focusStrong: string;
  focusHelp: string;
  reset: string;
}

/** English. */
export const preferencesEn: PreferenceStrings = {
  open: "Settings",
  title: "Settings",
  close: "Close",
  language: "Language",
  languages: { en: "English", fr: "Français" },
  theme: "Theme",
  themes: { system: "Match system", light: "Light", dark: "Dark" },
  accessibility: "Accessibility",
  motion: "Animations",
  motions: { system: "Match system", reduced: "Reduced", off: "Off" },
  motionHelp:
    "Reduced (the default) moves only to answer what you do, quickly and once. Off shows every change at once. Match system follows the operating system and keeps all the page's animations when it allows them.",
  contrast: "Contrast",
  contrasts: { system: "Match system", standard: "Standard", high: "High" },
  focus: "Keyboard focus",
  focusStrong: "Strong outline",
  focusHelp: "Draws a thick ring around the control the keyboard is on.",
  reset: "Reset to defaults",
};

/** French. */
export const preferencesFr: PreferenceStrings = {
  open: "Paramètres",
  title: "Paramètres",
  close: "Fermer",
  language: "Langue",
  languages: { en: "English", fr: "Français" },
  theme: "Thème",
  themes: { system: "Selon le système", light: "Clair", dark: "Sombre" },
  accessibility: "Accessibilité",
  motion: "Animations",
  motions: { system: "Selon le système", reduced: "Réduites", off: "Aucune" },
  motionHelp:
    "Réduites (par défaut) ne bouge que pour répondre à vos gestes, vite et une seule fois. Aucune affiche chaque changement d'un coup. Selon le système suit le système d'exploitation et garde toutes les animations de la page quand il le permet.",
  contrast: "Contraste",
  contrasts: { system: "Selon le système", standard: "Standard", high: "Élevé" },
  focus: "Focus du clavier",
  focusStrong: "Contour marqué",
  focusHelp: "Dessine un anneau épais autour du contrôle où se trouve le clavier.",
  reset: "Rétablir les valeurs par défaut",
};

/** The settings text in the page's language. */
export function usePreferenceStrings(): PreferenceStrings {
  return useLanguage().language === "fr" ? preferencesFr : preferencesEn;
}
