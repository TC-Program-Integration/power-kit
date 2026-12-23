/**
 * @file preferences.ts
 * @description The user's display preferences: the theme, how much the page moves, the contrast, and whether the keyboard
 * focus is drawn strongly. They are kept in the browser (localStorage) and put on the page's root element as attributes
 * (data-theme, data-motion, data-contrast, data-focus), which the CSS (theme/theme.css, motion/motion-modes.css) and the
 * animation code (motion/motion.ts) read. "Match system" is resolved here, and follows the system as it changes. A small
 * store lets any component read and change them (usePreferences). The language is not here: it has its own provider
 * (i18n/language.tsx).
 */

import { useSyncExternalStore } from "react";

/** The choices. "system" means: do what the operating system or the browser says. */
export type ThemeChoice = "system" | "light" | "dark";
/** How much the page moves: the system's choice, quick and still, or none. */
export type MotionChoice = "system" | "reduced" | "off";
/** The contrast. */
export type ContrastChoice = "system" | "standard" | "high";

/** Everything the user can choose. */
export interface Preferences {
  theme: ThemeChoice;
  motion: MotionChoice;
  contrast: ContrastChoice;
  /** Draws the keyboard focus as a thick ring with a halo. */
  strongFocus: boolean;
}

/** The storage key of the preferences. */
const storageKey = "pp-preferences";

/** What a new user gets: the light theme (a page shown inside a Power Apps app matches the app, which stays light when the system is dark), the contrast follows the system, and the page moves only to answer what you do (quick, once, never one thing after another). */
export const defaultPreferences: Preferences = {
  theme: "light",
  motion: "reduced",
  contrast: "system",
  strongFocus: false,
};

/** One of `allowed` if `value` is one, else `fallback`. */
function oneOf<Value extends string>(value: unknown, allowed: readonly Value[], fallback: Value): Value {
  return allowed.find((item) => item === value) ?? fallback;
}

/** The saved preferences; anything missing, unknown or unreadable is the default (storage can be blocked or edited). */
export function loadPreferences(): Preferences {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    const saved = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
    return {
      theme: oneOf(saved.theme, ["system", "light", "dark"], defaultPreferences.theme),
      motion: oneOf(saved.motion, ["system", "reduced", "off"], defaultPreferences.motion),
      contrast: oneOf(saved.contrast, ["system", "standard", "high"], "system"),
      strongFocus: saved.strongFocus === true,
    };
  } catch {
    return defaultPreferences;
  }
}

/** Whether the system matches a media query (false where the browser cannot say). */
function systemSays(query: string): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(query).matches;
}

/** What the preferences come to now, with "match system" worked out. */
export function resolvePreferences(preferences: Preferences) {
  return {
    theme:
      preferences.theme === "system"
        ? systemSays("(prefers-color-scheme: dark)")
          ? "dark"
          : "light"
        : preferences.theme,
    motion:
      preferences.motion === "system"
        ? systemSays("(prefers-reduced-motion: reduce)")
          ? "off"
          : "full"
        : preferences.motion,
    contrast:
      preferences.contrast === "system"
        ? systemSays("(prefers-contrast: more)")
          ? "high"
          : "standard"
        : preferences.contrast,
    focus: preferences.strongFocus ? "strong" : "standard",
  };
}

/** Puts the preferences on the page's root element, for the CSS and the animation code to read. */
export function applyPreferences(preferences: Preferences): void {
  const { dataset } = document.documentElement;
  const now = resolvePreferences(preferences);
  dataset.theme = now.theme;
  dataset.motion = now.motion;
  dataset.contrast = now.contrast;
  dataset.focus = now.focus;
}

let current: Preferences = defaultPreferences;
let started = false;
const listeners = new Set<() => void>();

/** Changes some preferences: saves them, applies them and tells everything that shows them. */
export function setPreferences(change: Partial<Preferences>): void {
  current = { ...current, ...change };
  try {
    localStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // The choice still works for this visit without storage; it is only lost on reload
  }
  applyPreferences(current);
  listeners.forEach((listener) => {
    listener();
  });
}

/** Goes back to following the system in everything. */
export function resetPreferences(): void {
  setPreferences(defaultPreferences);
}

/**
 * Starts the preferences: reads the saved ones and applies them (call it before the page is drawn, so there is no flash
 * of the wrong theme), and applies them again when the system changes (for the parts that follow it). Safe to call twice.
 */
export function startPreferences(): void {
  current = loadPreferences();
  applyPreferences(current);
  if (started || typeof window.matchMedia !== "function") return;
  started = true;
  for (const query of [
    "(prefers-color-scheme: dark)",
    "(prefers-reduced-motion: reduce)",
    "(prefers-contrast: more)",
  ]) {
    window.matchMedia(query).addEventListener("change", () => {
      applyPreferences(current);
    });
  }
}

/** The preferences as they are now, to draw from. */
export function usePreferences(): Preferences {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => current,
  );
}
