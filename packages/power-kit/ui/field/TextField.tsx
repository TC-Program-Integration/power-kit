/**
 * @file TextField.tsx
 * @description A single- or multi-line text field.
 */

import type { ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import type { TextSpec } from "../form/types";
import { controlA11y, FieldShell } from "./FieldShell";

/** The props of a text field. */
export interface TextFieldProps {
  spec: TextSpec;
  value: string;
  error?: Localized;
  readOnly?: boolean;
  belowLabel?: ReactNode;
  onChange: (value: string) => void;
}

/** A text input, or a text area when the spec has `rows`. */
export function TextField({ spec, value, error, readOnly, belowLabel, onChange }: TextFieldProps) {
  const { language } = useLanguage();
  const { id, label, required, hint, placeholder, maxLength } = spec;
  const common = {
    id,
    value,
    required,
    placeholder: placeholder ? localize(placeholder, language) : undefined,
    maxLength,
    readOnly: readOnly ?? spec.readOnly,
    ...controlA11y(id, hint, error),
  };
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} belowLabel={belowLabel}>
      {spec.rows ? (
        <textarea
          {...common}
          rows={spec.rows}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      ) : (
        <input
          {...common}
          type={spec.type ?? "text"}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </FieldShell>
  );
}
