/**
 * @file FileUploadField.tsx
 * @description An accessible file upload input with max-size validation (default 128 MB Dataverse
 * single-request limit) and a bilingual clear button.
 */

import { useRef, useState } from "react";
import { MAX_SINGLE_FILE_BYTES } from "../../core";
import type { FileSpec } from "../form/types";
import { useLanguage } from "../i18n/language";
import type { Localized } from "../i18n/strings";
import "../tokens.css";
import { controlA11y, FieldShell } from "./FieldShell";
import "./file-upload.css";

/** The props of FileUploadField. */
export interface FileUploadFieldProps {
  spec: FileSpec;
  /** The chosen file's name (or "" when none is selected). */
  value: string;
  error?: Localized;
  readOnly?: boolean;
  onChange: (fileName: string) => void;
  /** Receives the chosen File object (or null when cleared) for upload via uploadFileColumn(). */
  onFile?: (file: File | null) => void;
}

/** A labelled file upload field. */
export function FileUploadField({ spec, value, error, readOnly, onChange, onFile }: FileUploadFieldProps) {
  const { language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [sizeError, setSizeError] = useState<string>();
  const { id, label, required, hint, accept } = spec;
  const maxBytes = spec.maxBytes ?? MAX_SINGLE_FILE_BYTES;
  const disabled = readOnly ?? spec.readOnly;
  const shownError = error ?? sizeError;

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = "";
    setSizeError(undefined);
    onChange("");
    onFile?.(null);
  };

  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={shownError}>
      <div className="pp-file-field">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          {...controlA11y(id, hint, shownError)}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (file && file.size > maxBytes) {
              const mb = Math.round(maxBytes / (1024 * 1024));
              setSizeError(
                language === "fr" ? `Le fichier dépasse la limite de ${mb} Mo.` : `File exceeds the ${mb} MB limit.`,
              );
              event.target.value = "";
              onChange("");
              onFile?.(null);
              return;
            }
            setSizeError(undefined);
            onChange(file ? file.name : "");
            onFile?.(file);
          }}
        />
        {value ? (
          <>
            <span className="pp-file-name">{value}</span>
            {!disabled ? (
              <button type="button" className="pp-file-clear" onClick={handleClear}>
                {language === "fr" ? "Retirer" : "Remove"}
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </FieldShell>
  );
}
