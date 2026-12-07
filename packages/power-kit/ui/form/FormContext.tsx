/**
 * @file FormContext.tsx
 * @description Gives the Field component what it needs to draw any field by name: the specs, the
 * current values, the errors, the loaded options and the change handler. The page provides it
 * once, so its layout can say <Field name="eventCode" /> and nothing else.
 */

import { createContext, useContext } from "react";
import type { Localized } from "../i18n/strings";
import type { FieldSpec, FieldValue, Option } from "./types";

/** Everything the fields of one form share. */
export interface FormContextValue {
  specs: Record<string, FieldSpec>;
  values: Record<string, FieldValue>;
  errors: Partial<Record<string, Localized>>;
  /** Loaded options by field name; a missing entry means still loading. */
  options: Partial<Record<string, Option[]>>;
  /** Fields locked after loading (e.g. the destination when the plan has one). */
  locked: Partial<Record<string, boolean>>;
  /** Whether a conditional field is shown. */
  isVisible: (name: string) => boolean;
  change: (name: string, value: FieldValue) => void;
}

export const FormContext = createContext<FormContextValue | null>(null);

/** The form the component is in; throws when used outside a FormContext provider. */
export function useForm(): FormContextValue {
  const form = useContext(FormContext);
  if (!form) throw new Error("A <Field> must be inside a <FormContext.Provider>.");
  return form;
}
