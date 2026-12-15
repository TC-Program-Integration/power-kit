/**
 * @file LookupField.tsx
 * @description A searchable lookup field for large Dataverse tables. Uses Xrm.Utility.lookupObjects
 * (native lookup in model-driven apps, RecordPicker in standalone pages) or a custom onPick callback.
 */

import { useState } from "react";
import { getXrm } from "../../core";
import type { LookupSpec } from "../form/types";
import { useLanguage, useUiStrings } from "../i18n/language";
import type { Localized } from "../i18n/strings";
import "../tokens.css";
import { controlA11y, FieldShell } from "./FieldShell";
import "./lookup-field.css";

/** The props of LookupField. */
export interface LookupFieldProps {
  spec: LookupSpec;
  /** Selected record id (or comma-separated ids in multiple mode). */
  value: string;
  /** Optional display label(s) for the currently selected id(s). */
  displayValue?: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (value: string) => void;
  /** Receives the full chosen Xrm.LookupValue[] records. */
  onPickRecords?: (records: Xrm.LookupValue[]) => void;
  /** Optional override for picking records (defaults to Xrm.Utility.lookupObjects). */
  onBrowse?: () => Promise<Xrm.LookupValue[]>;
}

/** A searchable lookup field backed by Dataverse's lookup dialog or standalone RecordPicker. */
export function LookupField({
  spec,
  value,
  displayValue,
  error,
  readOnly,
  onChange,
  onPickRecords,
  onBrowse,
}: LookupFieldProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const [pickedLabel, setPickedLabel] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { id, label, required, hint, table, multiple } = spec;
  const disabled = (readOnly ?? spec.readOnly ?? false) || busy;
  const shownText = displayValue ?? (value ? (pickedLabel ?? value) : "");

  const browse = async () => {
    setBusy(true);
    try {
      const picked = onBrowse
        ? await onBrowse()
        : await getXrm().Utility.lookupObjects({
            defaultEntityType: table,
            entityTypes: [table],
            allowMultiSelect: Boolean(multiple),
          });
      if (picked.length > 0) {
        onChange(multiple ? picked.map((r) => r.id).join(",") : picked[0].id);
        setPickedLabel(picked.map((r) => r.name ?? r.id).join(", "));
        onPickRecords?.(picked);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <div className="pp-lookup-field">
        <input
          id={id}
          type="text"
          className="pp-lookup-input"
          value={shownText}
          readOnly
          disabled={disabled}
          placeholder={strings.selectOption}
          {...controlA11y(id, hint, error)}
        />
        <button
          type="button"
          className="pp-lookup-btn"
          disabled={disabled}
          onClick={() => {
            void browse();
          }}
        >
          {strings.search}
        </button>
        {value && !disabled ? (
          <button
            type="button"
            className="pp-lookup-btn"
            onClick={() => {
              setPickedLabel(undefined);
              onChange("");
              onPickRecords?.([]);
            }}
          >
            {language === "fr" ? "Effacer" : "Clear"}
          </button>
        ) : null}
      </div>
    </FieldShell>
  );
}
