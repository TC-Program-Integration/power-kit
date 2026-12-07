/**
 * @file NumberField.tsx
 * @description A number field. It holds the typed text; parseNumber turns it into a number.
 */

import type { Localized } from "../i18n/strings";
import type { NumberSpec } from "../form/types";
import { InputField } from "./InputField";

/** The props of a number field. */
export interface NumberFieldProps {
  spec: NumberSpec;
  value: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

/** A number input; `min` and `step` limit what the browser accepts. */
export function NumberField(props: NumberFieldProps) {
  return <InputField {...props} type="number" min={props.spec.min} step={props.spec.step} />;
}
