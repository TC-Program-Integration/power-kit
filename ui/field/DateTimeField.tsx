/**
 * @file DateTimeField.tsx
 * @description A date-and-time ("yyyy-mm-ddThh:mm") or time ("hh:mm") field.
 */

import type { DateTimeSpec } from "../form/types";
import type { Localized } from "../i18n/strings";
import { InputField } from "./InputField";

/** The props of a date-time or time field. */
export interface DateTimeFieldProps {
  spec: DateTimeSpec;
  value: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

/** A date-and-time or time-only input. */
export function DateTimeField(props: DateTimeFieldProps) {
  return <InputField {...props} type={props.spec.kind === "time" ? "time" : "datetime-local"} />;
}
