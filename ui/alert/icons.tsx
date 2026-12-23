/**
 * @file icons.tsx
 * @description The 16px status icons of an Alert: an outlined circle with an "i", a triangle with a "!", a circle
 * with an "x", and a circle with a check. They take the alert's colour (currentColor) and are decorative.
 */

import type { ReactNode } from "react";
import type { AlertKind } from "./Alert";

/** Props of an alert icon. */
interface AlertIconProps {
  /** The kind of alert the icon belongs to. */
  kind: AlertKind;
}

/** The status icon that leads an alert, chosen by its kind. It is decorative: the words carry the meaning. */
export function AlertIcon({ kind }: AlertIconProps) {
  return (
    <svg
      className="pp-alert-icon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden="true"
    >
      {GLYPHS[kind]}
    </svg>
  );
}

/** Information: a circle with an "i". */
function InfoGlyph() {
  return (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <line x1="8" y1="7.25" x2="8" y2="11.25" />
      <circle cx="8" cy="4.9" r="0.4" fill="currentColor" stroke="none" />
    </>
  );
}

/** Warning: a triangle with a "!". */
function WarningGlyph() {
  return (
    <>
      <path d="M8 2.1 L14.4 13.4 H1.6 Z" />
      <line x1="8" y1="6.4" x2="8" y2="9.6" />
      <circle cx="8" cy="11.6" r="0.4" fill="currentColor" stroke="none" />
    </>
  );
}

/** Error: a circle with an "x". */
function ErrorGlyph() {
  return (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <line x1="5.6" y1="5.6" x2="10.4" y2="10.4" />
      <line x1="10.4" y1="5.6" x2="5.6" y2="10.4" />
    </>
  );
}

/** Success: a circle with a check mark. */
function SuccessGlyph() {
  return (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <polyline points="5.1,8.2 7.1,10.2 10.9,6.1" />
    </>
  );
}

/** The drawing of each kind of alert icon. */
const GLYPHS: Record<AlertKind, ReactNode> = {
  info: <InfoGlyph />,
  warning: <WarningGlyph />,
  error: <ErrorGlyph />,
  success: <SuccessGlyph />,
};
