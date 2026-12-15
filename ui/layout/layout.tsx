/**
 * @file layout.tsx
 * @description The page container, titled sections and rows of fields.
 */

import type { ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./page.css";
import "./row.css";
import "./section.css";

/** Background surface style for a Page. */
export type PageBackground = "surface" | "app";

/** The props of Page. */
export interface PageProps {
  title: Localized;
  titleActions?: ReactNode;
  /** "surface" (default) uses `--pp-surface`; "app" uses the tinted `--pp-page-bg` behind cards. */
  background?: PageBackground;
  children: ReactNode;
}

/** The page: a heading and the sections of the form. `titleActions` sit at the right end of the title row. */
export function Page({ title, titleActions, background = "surface", children }: PageProps) {
  const { language } = useLanguage();
  const className = background === "app" ? "pp-page pp-page-bg" : "pp-page";
  return (
    <main className={className}>
      <h1>{localize(title, language)}</h1>
      {titleActions && <div className="pp-page-actions">{titleActions}</div>}
      {children}
    </main>
  );
}

/** A titled group of fields (a fieldset with a legend). */
export function Section({ title, children }: { title: Localized; children: ReactNode }) {
  const { language } = useLanguage();
  return (
    <fieldset className="pp-section">
      <legend>{localize(title, language)}</legend>
      {children}
    </fieldset>
  );
}

/** Fields side by side; they wrap to one column when the dialog is narrow. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="pp-row">{children}</div>;
}
