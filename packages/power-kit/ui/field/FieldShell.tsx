/**
 * @file FieldShell.tsx
 * @description What every form field shares: a label with the required marker, a hint, the
 * control, and an error message wired for screen readers. The concrete fields (TextField,
 * NumberField, DateField, SelectField, CheckboxListField) render their control inside it.
 */

import type { ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./field.css";

/** The accessibility attributes a control needs: what describes it and whether it is invalid. */
export interface ControlA11y {
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
}

/** The aria attributes for a control: the hint and the error, when present. */
export function controlA11y(id: string, hint: Localized | undefined, error: Localized | undefined): ControlA11y {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return { "aria-describedby": describedBy || undefined, "aria-invalid": error ? true : undefined };
}

/** The props of the shell. */
export interface FieldShellProps {
  id: string;
  label: Localized;
  required?: boolean;
  hint?: Localized;
  error?: Localized;
  /** Extra content under the label, before the hint (the approver's "found from your position" line). */
  belowLabel?: ReactNode;
  /** The control. */
  children: ReactNode;
}

/** The wrapper of a field: label, hint, control and error message. */
export function FieldShell({ id, label, required, hint, error, belowLabel, children }: FieldShellProps) {
  const { language } = useLanguage();
  const hintText = hint ? localize(hint, language) : undefined;
  const errorText = error ? localize(error, language) : undefined;
  return (
    <div className={errorText ? "pp-field pp-invalid" : "pp-field"}>
      <label htmlFor={id}>
        {localize(label, language)}
        {required ? (
          <span className="pp-required" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {belowLabel}
      {hintText ? (
        <p id={`${id}-hint`} className="pp-hint">
          {hintText}
        </p>
      ) : null}
      {children}
      <p id={`${id}-error`} className="pp-error" hidden={!errorText}>
        {errorText}
      </p>
    </div>
  );
}
