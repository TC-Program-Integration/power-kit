/**
 * @file LoadingState.tsx
 * @description Centered loading indicator with delayed appearance and visually-hidden accessible status by default.
 */

import type { Localized } from "../i18n/strings";
import { Spinner, type SpinnerSize } from "../spinner/Spinner";
import "../tokens.css";
import "./loading.css";

/** The props of LoadingState. */
export interface LoadingStateProps {
  /** Status label announced to screen readers; defaults to the kit's Loading string. */
  label?: Localized;
  /** Delay in milliseconds before showing the spinner so fast loads do not flash; defaults to 300. */
  delay?: number;
  /** Size of the indicator; defaults to "md". */
  size?: SpinnerSize;
  /** Shows the status text visibly next to the ring when true; hidden with `.pp-sr-only` by default. */
  showLabel?: boolean;
}

/** Centered loading placeholder backed by Spinner with a 300ms default anti-flash delay. */
export function LoadingState({ label, delay = 300, size = "md", showLabel = false }: LoadingStateProps) {
  return (
    <div className="pp-loading-state">
      <Spinner label={label} delay={delay} size={size} srOnlyLabel={!showLabel} />
    </div>
  );
}
