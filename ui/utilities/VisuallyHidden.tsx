/**
 * @file VisuallyHidden.tsx
 * @description Renders text available to assistive technology without taking visual space.
 */

import type { ReactNode } from "react";
import "../tokens.css";

/** Element tag supported by VisuallyHidden. */
export type VisuallyHiddenTag = "span" | "div" | "p";

/** The props of VisuallyHidden. */
export interface VisuallyHiddenProps {
  /** HTML element to render; defaults to "span". */
  as?: VisuallyHiddenTag;
  /** Accessible content hidden visually via `.pp-sr-only`. */
  children: ReactNode;
}

/** Hides content visually while keeping it accessible to screen readers. */
export function VisuallyHidden({ as = "span", children }: VisuallyHiddenProps) {
  const Tag = as;
  return <Tag className="pp-sr-only">{children}</Tag>;
}
