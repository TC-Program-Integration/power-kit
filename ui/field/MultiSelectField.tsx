/**
 * @file MultiSelectField.tsx
 * @description A Dataverse MultiSelectPicklist (Choices) field rendered as an accessible group of
 * checkboxes, sharing CheckboxListField's layout and bilingual loading/empty states.
 */

import type { MultiSelectSpec, Option } from "../form/types";
import type { Localized } from "../i18n/strings";
import { CheckboxListField } from "./CheckboxListField";

/** The props of MultiSelectField. */
export interface MultiSelectFieldProps {
  spec: MultiSelectSpec;
  options: Option[] | undefined;
  value: string[];
  error?: Localized;
  onChange: (value: string[]) => void;
}

/** A multi-select choice field backed by Dataverse MultiSelectPicklist metadata. */
export function MultiSelectField({ spec, options, value, error, onChange }: MultiSelectFieldProps) {
  return (
    <CheckboxListField
      spec={{ ...spec, kind: "checkboxes" }}
      options={options}
      value={value}
      error={error}
      onChange={onChange}
    />
  );
}
