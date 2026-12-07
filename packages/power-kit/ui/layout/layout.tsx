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

/** The page: a heading and the sections of the form. `titleActions` sit at the right end of the title row. */
export function Page({
  title,
  titleActions,
  children,
}: {
  title: Localized;
  titleActions?: ReactNode;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  return (
    <main className="pp-page">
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
