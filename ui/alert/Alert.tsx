/**
 * @file Alert.tsx
 * @description A highlighted message above or between fields: information, success, warning or error.
 */

import type { ReactNode } from "react";
import "../tokens.css";
import "./alert.css";

/** The kinds of alert; each has its own colour. */
export type AlertKind = "info" | "success" | "warning" | "error";

/** The props of an alert. */
export interface AlertProps {
  /** The colour and the urgency; the default is "info". */
  kind?: AlertKind;
  /** An optional bold title before the message. */
  title?: string;
  children: ReactNode;
}

/** A message box. An error is announced at once (`role="alert"`); the others politely (`role="status"`). */
export function Alert({ kind = "info", title, children }: AlertProps) {
  return (
    <div className={`pp-alert pp-${kind}`} role={kind === "error" ? "alert" : "status"}>
      {title ? <strong>{title}</strong> : null}
      <span>{children}</span>
    </div>
  );
}
