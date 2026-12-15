/**
 * @file SwitchField.tsx
 * @description An accessible boolean switch toggle (`role="switch"`), storing "true" or "false".
 */

import type { SwitchSpec } from "../form/types";
import { useLanguage } from "../i18n/language";
import type { Localized } from "../i18n/strings";
import "../tokens.css";
import { controlA11y, FieldShell } from "./FieldShell";
import "./switch.css";

/** The props of SwitchField. */
export interface SwitchFieldProps {
  spec: SwitchSpec;
  value: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

/** A labelled boolean switch toggle. */
export function SwitchField({ spec, value, error, readOnly, onChange }: SwitchFieldProps) {
  const { language } = useLanguage();
  const { id, label, required, hint } = spec;
  const checked = value === "true";
  const disabled = readOnly ?? spec.readOnly;
  const stateLabel = checked ? (language === "fr" ? "Oui" : "Yes") : language === "fr" ? "Non" : "No";

  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <span className="pp-switch-row">
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="pp-switch-input"
          checked={checked}
          disabled={disabled}
          aria-checked={checked}
          {...controlA11y(id, hint, error)}
          onChange={(event) => {
            onChange(event.target.checked ? "true" : "false");
          }}
        />
        <span>{stateLabel}</span>
      </span>
    </FieldShell>
  );
}
