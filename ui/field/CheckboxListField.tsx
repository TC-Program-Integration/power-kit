/**
 * @file CheckboxListField.tsx
 * @description One checkbox per option (e.g. the records to link through an N:N relationship).
 * The value is the ids of the ticked ones.
 */

import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import type { CheckboxesSpec, Option } from "../form/types";
import "./checkbox-list.css";
import { controlA11y } from "./FieldShell";

/** The props of a checkbox list. */
export interface CheckboxListFieldProps {
  spec: CheckboxesSpec;
  /** undefined while the options are loading. */
  options: Option[] | undefined;
  value: string[];
  error?: Localized;
  onChange: (value: string[]) => void;
}

/** A group of checkboxes in a fieldset; the legend is the label. */
export function CheckboxListField({ spec, options, value, error, onChange }: CheckboxListFieldProps) {
  const strings = useUiStrings();
  const { language } = useLanguage();
  const { id, label, required, hint } = spec;
  const hintText = hint ? localize(hint, language) : undefined;
  const errorText = error ? localize(error, language) : undefined;
  const ticked = new Set(value.map((id) => id.toLowerCase()));
  const toggle = (optionValue: string, checked: boolean) => {
    const others = value.filter((id) => id.toLowerCase() !== optionValue.toLowerCase());
    onChange(checked ? [...others, optionValue] : others);
  };
  return (
    <div className={errorText ? "pp-field pp-invalid" : "pp-field"}>
      <fieldset id={id} className="pp-checkboxes" {...controlA11y(id, hint, error)}>
        <legend>
          {localize(label, language)}
          {required ? (
            <span className="pp-required" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </legend>
        {hintText ? (
          <p id={`${id}-hint`} className="pp-hint">
            {hintText}
          </p>
        ) : null}
        <div className="pp-checkbox-list">
          {options === undefined ? strings.loading : null}
          {options?.length === 0 ? strings.noOptions : null}
          {options?.map((option, index) => (
            <label key={option.value} className="pp-checkbox">
              <input
                id={`${id}-${index}`}
                type="checkbox"
                name={id}
                value={option.value}
                checked={ticked.has(option.value.toLowerCase())}
                onChange={(event) => {
                  toggle(option.value, event.target.checked);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p id={`${id}-error`} className="pp-error" hidden={!errorText}>
        {errorText}
      </p>
    </div>
  );
}
