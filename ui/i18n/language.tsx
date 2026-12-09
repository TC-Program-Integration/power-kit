/**
 * @file language.tsx
 * @description The page's language: picked from the saved choice, then the Dynamics user's
 * language, then the browser's, and kept in a context so every component draws its text in it.
 */

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { currentUserLanguage } from "../../core";
import { type Language, type UiStrings, uiStrings } from "./strings";

/** The storage key that remembers the user's language choice. */
const storageKey = "pp-language";

/** The current language and the function that changes it. */
export const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({
  language: "en",
  setLanguage: () => undefined,
});

/** The language to start with: the saved choice, else the Dynamics user's language, else the browser's. */
export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "en" || saved === "fr") return saved;
  } catch {
    // Storage can be blocked (private browsing); fall through to the next source
  }
  try {
    return currentUserLanguage();
  } catch {
    // No Xrm on a page opened outside the app; fall through to the browser's language
  }
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

/** Provides the language to the page; sets the document's language and remembers the choice. */
export function LanguageProvider({ children, initial }: { children: ReactNode; initial?: Language }) {
  const [language, setLanguage] = useState<Language>(() => initial ?? initialLanguage());

  // Saves the choice only when the user changes language, not on the first draw.
  const choose = useCallback((next: Language) => {
    setLanguage(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The switch still works without storage; the choice is only lost on reload
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "fr" ? "fr-CA" : "en-CA";
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage: choose }), [language, choose]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** The current language and its setter, from the nearest LanguageProvider. */
export function useLanguage() {
  return useContext(LanguageContext);
}

/** The UI kit's text in the current language. */
export function useUiStrings(): UiStrings {
  return uiStrings[useLanguage().language];
}
