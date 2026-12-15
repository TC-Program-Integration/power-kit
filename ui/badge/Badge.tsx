/**
 * @file Badge.tsx
 * @description A small coloured label for a status, e.g. "Approved".
 */

import type { ReactNode } from "react";
import "../tokens.css";
import "./badge.css";

/** The tones of a badge; "neutral" is grey. */
export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "error";

/** The props of a badge. */
export interface BadgeProps {
  /** The colour; the default is "neutral". */
  tone?: BadgeTone;
  children: ReactNode;
}

/** A pill with a short text. The colour is never the only signal: the text says the status. */
export function Badge({ tone = "neutral", children }: BadgeProps) {
  return <span className={`pp-badge pp-${tone}`}>{children}</span>;
}
