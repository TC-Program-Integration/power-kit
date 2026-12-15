/**
 * @file Card.tsx
 * @description Surface container with Fluent card elevation, optional heading, and header actions.
 */

import type { ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./card.css";

/** Container element supported by Card. */
export type CardTag = "section" | "article" | "div";

/** The props of Card. */
export interface CardProps {
  /** Semantic container element; defaults to "section". */
  as?: CardTag;
  /** Optional bilingual card heading rendered in the header row. */
  title?: Localized;
  /** Optional actions aligned to the end of the header row. */
  actions?: ReactNode;
  /** Additional CSS class names for layout overrides. */
  className?: string;
  children: ReactNode;
}

/** An elevated surface card with optional title and header actions. */
export function Card({ as = "section", title, actions, className, children }: CardProps) {
  const { language } = useLanguage();
  const Tag = as;
  const classes = ["pp-card", className].filter(Boolean).join(" ");
  return (
    <Tag className={classes}>
      {(title !== undefined || actions !== undefined) && (
        <div className="pp-card-head">
          {title !== undefined ? <h2 className="pp-card-title">{localize(title, language)}</h2> : <span />}
          {actions !== undefined && <div className="pp-card-actions">{actions}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
