/**
 * @file LanguageSwitch.tsx
 * @description A button that switches the page between English and French. It names the
 * language it switches to, so it reads correctly in either language.
 */

import "../tokens.css";
import "./language-switch.css";
import { useLanguage, useUiStrings } from "./language";

/** Switches the page's language; the button shows the other language's name. */
export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const strings = useUiStrings();
  return (
    <nav className="pp-language" aria-label={strings.languageLabel}>
      <button
        type="button"
        lang={language === "en" ? "fr-CA" : "en-CA"}
        onClick={() => {
          setLanguage(language === "en" ? "fr" : "en");
        }}
      >
        {strings.otherLanguage}
      </button>
    </nav>
  );
}
