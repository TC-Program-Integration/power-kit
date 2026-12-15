/**
 * @file EmptyState.tsx
 * @description Centered empty-state panel for lists, tables, and panels with no records yet.
 */

import type { ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import { Button } from "../save-bar/Button";
import "../tokens.css";
import "./empty-state.css";

/** Action button shown below an EmptyState description. */
export interface EmptyStateAction {
  /** Label shown on the action button. */
  label: Localized;
  /** Called when the user clicks the action button. */
  onClick: () => void;
}

/** The props of EmptyState. */
export interface EmptyStateProps {
  /** Optional decorative icon (`aria-hidden="true"`). */
  icon?: ReactNode;
  /** Heading naming the empty state. */
  title: Localized;
  /** Optional explanatory copy below the title. */
  text?: Localized;
  /** Optional primary next-step action button. */
  action?: EmptyStateAction;
}

/** Displays a centered empty-state message with muted styling and an optional next-step action. */
export function EmptyState({ icon, title, text, action }: EmptyStateProps) {
  const { language } = useLanguage();
  return (
    <div className="pp-empty-state">
      {icon !== undefined && (
        <span className="pp-empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <h3 className="pp-empty-state-title">{localize(title, language)}</h3>
      {text !== undefined && <p className="pp-empty-state-text">{localize(text, language)}</p>}
      {action !== undefined && (
        <div className="pp-empty-state-action">
          <Button variant="secondary" onClick={action.onClick}>
            {localize(action.label, language)}
          </Button>
        </div>
      )}
    </div>
  );
}
