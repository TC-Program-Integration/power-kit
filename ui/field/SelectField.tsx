/**
 * @file SelectField.tsx
 * @description A select whose options are loaded from Dataverse: shows "Loading..." (disabled)
 * until they arrive, then the placeholder, the options and any extra options.
 */

import type { ReactNode } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import type { Option, SelectSpec } from "../form/types";
import { controlA11y, FieldShell } from "./FieldShell";

/** The props of a select field. */
export interface SelectFieldProps {
  spec: SelectSpec;
  /** undefined while the options are loading. */
  options: Option[] | undefined;
  value: string;
  error?: Localized;
  belowLabel?: ReactNode;
  onChange: (value: string) => void;
}

/** A select with a placeholder; disabled while loading or read-only. */
export function SelectField({ spec, options, value, error, belowLabel, onChange }: SelectFieldProps) {
  const strings = useUiStrings();
  const { language } = useLanguage();
  const { id, label, required, hint } = spec;
  const loading = options === undefined;
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error} belowLabel={belowLabel}>
      <select
        id={id}
        value={loading ? "" : value}
        required={required}
        disabled={loading || spec.readOnly}
        {...controlA11y(id, hint, error)}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {loading ? (
          <option value="">{strings.loading}</option>
        ) : (
          <>
            <option value="">{spec.placeholder ? localize(spec.placeholder, language) : strings.selectOption}</option>
            {[...options, ...(spec.extraOptions ?? [])].map((option) => (
              <option key={option.value} value={option.value}>
                {localize(option.label, language)}
              </option>
            ))}
          </>
        )}
      </select>
    </FieldShell>
  );
}
