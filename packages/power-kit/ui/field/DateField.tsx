/**
 * @file DateField.tsx
 * @description A date picker; its value is "yyyy-mm-dd" or "".
 */

import type { Localized } from "../i18n/strings";
import type { DateSpec } from "../form/types";
import { InputField } from "./InputField";

/** The props of a date field. */
export interface DateFieldProps {
  spec: DateSpec;
  value: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

/** A date input. */
export function DateField(props: DateFieldProps) {
  return <InputField {...props} type="date" />;
}
