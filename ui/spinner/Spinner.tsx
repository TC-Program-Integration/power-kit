/**
 * @file Spinner.tsx
 * @description A small "busy" indicator with a text, for something that is loading.
 */

import { useEffect, useState } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./spinner.css";

/** Size of a Spinner ring. */
export type SpinnerSize = "sm" | "md" | "lg";

/** The props of a spinner. */
export interface SpinnerProps {
  /** What is happening; the default is the kit's Loading text. */
  label?: Localized;
  /** Size of the spinning indicator; defaults to "md". */
  size?: SpinnerSize;
  /** Delay in milliseconds before rendering so fast loads do not flash; defaults to 0. */
  delay?: number;
  /** When true, keeps the label visually hidden while announcing it via `role="status"`. */
  srOnlyLabel?: boolean;
  /** When true, the spinner fills a block: centred in a column at least 160px tall, with a 24px ring. Use it when the page is only loading. */
  block?: boolean;
}

/** A turning ring and its label, announced politely to screen readers. */
export function Spinner({ label, size = "md", delay = 0, srOnlyLabel = false, block = false }: SpinnerProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const [shownDelay, setShownDelay] = useState<number | null>(delay <= 0 ? delay : null);

  useEffect(() => {
    if (delay <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setShownDelay(delay);
    }, delay);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delay]);

  if (delay > 0 && shownDelay !== delay) return null;

  const text = label ? localize(label, language) : strings.loading;
  return (
    <span
      className={block ? `pp-spinner pp-spinner-${size} pp-spinner-block` : `pp-spinner pp-spinner-${size}`}
      role="status"
    >
      <span className="pp-spinner-dot" aria-hidden="true" />
      <span className={srOnlyLabel ? "pp-sr-only" : undefined}>{text}</span>
    </span>
  );
}
