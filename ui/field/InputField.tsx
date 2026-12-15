/**
 * @file InputField.tsx
 * @description The one-line input NumberField and DateField share: the label, hint, error and
 * accessibility wiring come from FieldShell, the input's type and limits from the caller.
 */

import { useLanguage } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import type { SpecBase } from "../form/types";
import { controlA11y, FieldShell } from "./FieldShell";

/** The props of InputField. */
export interface InputFieldProps {
  spec: SpecBase;
  /** The input's type; the value is always the text the browser holds. */
  type: "number" | "date" | "datetime-local" | "time";
  value: string;
  error?: Localized;
  readOnly?: boolean;
  min?: number;
  step?: number;
  onChange: (value: string) => void;
}

/** A labelled input of the given type. */
export function InputField({ spec, type, value, error, readOnly, min, step, onChange }: InputFieldProps) {
  const { language } = useLanguage();
  const { id, label, required, hint, placeholder } = spec;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        placeholder={placeholder ? localize(placeholder, language) : undefined}
        min={min}
        step={step}
        readOnly={readOnly ?? spec.readOnly}
        {...controlA11y(id, hint, error)}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </FieldShell>
  );
}
