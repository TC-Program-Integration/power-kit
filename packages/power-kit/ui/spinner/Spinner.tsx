/**
 * @file Spinner.tsx
 * @description A small "busy" indicator with a text, for something that is loading.
 */

import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./spinner.css";

/** The props of a spinner. */
export interface SpinnerProps {
  /** What is happening; the default is the kit's Loading text. */
  label?: Localized;
}

/** A turning ring and its label, announced politely to screen readers. */
export function Spinner({ label }: SpinnerProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  return (
    <span className="pp-spinner" role="status">
      <span className="pp-spinner-dot" aria-hidden="true" />
      {label ? localize(label, language) : strings.loading}
    </span>
  );
}
