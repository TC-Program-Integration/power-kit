/**
 * @file mountPage.tsx
 * @description Starts a page: when the document is ready, draws the page component into
 * page.html's #root, inside React's StrictMode (which runs effects twice in development to
 * expose code that is not safe to repeat; it does nothing in production) and a LanguageProvider
 * that gives the page its language.
 */

import { type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StandaloneDialogHost } from "../dialog/StandaloneDialogHost";
import { LanguageProvider } from "../i18n/language";
import { startPreferences } from "../preferences/preferences";
import { StandaloneLookupHost } from "../record-picker/StandaloneLookupHost";

/** Draws `page` into #root once the document has loaded. Throws if page.html has no #root. */
export function mountPage(page: ReactNode): void {
  document.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("root");
    if (!root) throw new Error("page.html has no #root element.");
    // The theme, the motion and the contrast are on the page before it is drawn, so there is no flash of the wrong ones.
    startPreferences();
    createRoot(root).render(
      <StrictMode>
        <LanguageProvider>
          {page}
          <StandaloneLookupHost />
          <StandaloneDialogHost />
        </LanguageProvider>
      </StrictMode>,
    );
  });
}
