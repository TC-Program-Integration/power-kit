/**
 * @file Alert.tsx
 * @description A highlighted message above or between fields: information, success, warning or error.
 */

import type { ReactNode } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import { DismissIcon } from "../icons/icons";
import { Button } from "../save-bar/Button";
import "../tokens.css";
import "./alert.css";
import { AlertIcon } from "./icons";

/** The kinds of alert; each has its own colour. */
export type AlertKind = "info" | "success" | "warning" | "error";

/** Interactive action button rendered inside an Alert. */
export interface AlertAction {
  /** Label shown on the action button. */
  label: Localized;
  /** Called when the user presses the action button. */
  onClick: () => void;
}

/** The props of an alert. */
export interface AlertProps {
  /** The colour and the urgency; the default is "info". */
  kind?: AlertKind;
  /** An optional bold title before the message. */
  title?: Localized;
  /** Optional secondary action button (e.g. "Try again"). */
  action?: AlertAction;
  /** Optional dismiss handler; when provided, renders a close icon button. */
  onDismiss?: () => void;
  /** Optional technical diagnostic details shown inside a collapsible disclosure. */
  details?: string;
  children: ReactNode;
}

/** A message box. An error is announced at once (`role="alert"`); the others politely (`role="status"`). */
export function Alert({ kind = "info", title, action, onDismiss, details, children }: AlertProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const hasExtras = action !== undefined || onDismiss !== undefined || details !== undefined;
  return (
    <div className={`pp-alert pp-${kind}`} role={kind === "error" ? "alert" : "status"}>
      <AlertIcon kind={kind} />
      {title !== undefined ? <strong>{localize(title, language)}</strong> : null}
      <span className="pp-alert-body">{children}</span>
      {action !== undefined && (
        <span className="pp-alert-actions">
          <Button variant="secondary" onClick={action.onClick}>
            {localize(action.label, language)}
          </Button>
        </span>
      )}
      {onDismiss !== undefined && (
        <span className="pp-alert-dismiss">
          <Button variant="subtle" iconOnly icon={<DismissIcon />} onClick={onDismiss}>
            {strings.close}
          </Button>
        </span>
      )}
      {hasExtras && details !== undefined && (
        <details className="pp-alert-details">
          <summary>{language === "fr" ? "Détails techniques" : "Technical details"}</summary>
          <pre className="pp-alert-details-body">{details}</pre>
        </details>
      )}
    </div>
  );
}
