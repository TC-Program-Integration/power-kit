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

/** How a Page is framed: "page" for a full page, "dialog" for a page shown in a Dataverse dialog. */
export type PageChrome = "page" | "dialog";

/** The props of Page. */
export interface PageProps {
  title: Localized;
  /** Actions for the title row. In a dialog they move to the footer's left end instead. */
  titleActions?: ReactNode;
  /** "surface" (default) uses `--pp-surface`; "app" uses the tinted `--pp-page-bg` behind cards. */
  background?: PageBackground;
  /** "page" (default) shows the title. "dialog" for a page shown in a Dataverse dialog, whose header already shows the title: the heading is kept for screen readers only, and the body fills the dialog. */
  chrome?: PageChrome;
  /**
   * The action bar at the bottom: buttons, with the primary action first (left-most) and the secondary ones after it, as in a native dialog.
   * In a dialog the bar stays visible while the content scrolls.
   */
  footer?: ReactNode;
  children: ReactNode;
}

/** The page: a heading, the sections of the form, and an optional footer bar. */
export function Page({ title, titleActions, background = "surface", chrome = "page", footer, children }: PageProps) {
  const { language } = useLanguage();
  const dialog = chrome === "dialog";
  const className = ["pp-page", background === "app" && "pp-page-bg", dialog && "pp-page-dialog"]
    .filter(Boolean)
    .join(" ");
  const showFooter = footer !== undefined || (dialog && titleActions !== undefined);
  return (
    <main className={className}>
      <h1 className={dialog ? "pp-sr-only" : undefined}>{localize(title, language)}</h1>
      {!dialog && titleActions && <div className="pp-page-actions">{titleActions}</div>}
      {children}
      {showFooter && (
        <footer className="pp-page-footer">
          {dialog && titleActions !== undefined && <div className="pp-page-footer-start">{titleActions}</div>}
          {footer !== undefined && <div className="pp-page-footer-end">{footer}</div>}
        </footer>
      )}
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
