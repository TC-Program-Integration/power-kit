/**
 * @file Field.tsx
 * @description Draws one field of the form by name, using its spec, value, error and options
 * from the form context. Renders nothing while a conditional field is hidden.
 */

import type { ReactNode } from "react";
import { CheckboxListField } from "../field/CheckboxListField";
import { DateField } from "../field/DateField";
import { DateTimeField } from "../field/DateTimeField";
import { FileUploadField } from "../field/FileUploadField";
import { LookupField } from "../field/LookupField";
import { MultiSelectField } from "../field/MultiSelectField";
import { NumberField } from "../field/NumberField";
import { SelectField } from "../field/SelectField";
import { SwitchField } from "../field/SwitchField";
import { TextField } from "../field/TextField";
import { useForm } from "./FormContext";

/** The props of Field. */
export interface FieldProps {
  name: string;
  /** Extra content under the label (text fields and selects). */
  belowLabel?: ReactNode;
}

/** One field of the form, by name. */
export function Field({ name, belowLabel }: FieldProps) {
  const form = useForm();
  if (!Object.hasOwn(form.specs, name)) throw new Error(`The form has no field "${name}".`);
  if (!form.isVisible(name)) return null;
  const spec = form.specs[name];
  const value = form.values[name];
  const error = form.errors[name];
  const readOnly = form.locked[name] ? true : undefined;
  const change = (next: string | string[]) => {
    form.change(name, next);
  };
  switch (spec.kind) {
    case "text":
      return (
        <TextField
          spec={spec}
          value={String(value)}
          error={error}
          readOnly={readOnly}
          belowLabel={belowLabel}
          onChange={change}
        />
      );
    case "number":
      return <NumberField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
    case "date":
      return <DateField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
    case "datetime":
    case "time":
      return <DateTimeField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
    case "switch":
      return <SwitchField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
    case "select":
      return (
        <SelectField
          spec={spec}
          options={form.options[name]}
          value={String(value)}
          error={error}
          belowLabel={belowLabel}
          onChange={change}
        />
      );
    case "checkboxes":
      return (
        <CheckboxListField
          spec={spec}
          options={form.options[name]}
          value={Array.isArray(value) ? value : []}
          error={error}
          onChange={change}
        />
      );
    case "multiChoice":
      return (
        <MultiSelectField
          spec={spec}
          options={form.options[name]}
          value={Array.isArray(value) ? value : []}
          error={error}
          onChange={change}
        />
      );
    case "file":
      return <FileUploadField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
    case "lookup":
      return <LookupField spec={spec} value={String(value)} error={error} readOnly={readOnly} onChange={change} />;
  }
}
