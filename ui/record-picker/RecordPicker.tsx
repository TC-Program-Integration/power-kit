/**
 * @file RecordPicker.tsx
 * @description A searchable, paginated single-record picker for standalone Dataverse pages. Its
 * wording uses the table's display name, so it works for any table.
 */

import { useEffect, useRef, useState } from "react";
import { ENGLISH_LANGUAGE_ID, errorMessage, FRENCH_LANGUAGE_ID, odataString, type StandaloneLookup } from "../../core";
import { useLanguage, useUiStrings } from "../i18n/language";
import "../tokens.css";
import "./record-picker.css";

/** What the status line says; kept as a state (not text) so it redraws when the language changes. */
type PickerStatus = "loading" | "select" | "none" | { error: string };

/** Lets the user search a table, page through the results and pick one record. */
export function RecordPicker({
  lookup,
  onClose,
}: {
  lookup: StandaloneLookup;
  onClose: (records: Xrm.LookupValue[]) => void;
}) {
  const strings = useUiStrings();
  const { language } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const revision = useRef({ value: 0 });
  const [rows, setRows] = useState<Xrm.LookupValue[]>([]);
  const [nextLink, setNextLink] = useState("");
  const [status, setStatus] = useState<PickerStatus>("loading");
  const { base, info, table, request } = lookup;
  const labels = info.DisplayName;
  const code = language === "fr" ? FRENCH_LANGUAGE_ID : ENGLISH_LANGUAGE_ID;
  const noun = (
    labels?.LocalizedLabels?.find((label) => label.LanguageCode === code)?.Label ??
    labels?.UserLocalizedLabel?.Label ??
    strings.record
  ).toLowerCase();
  const article = /^[aeiou]/.test(noun) ? "an" : "a";

  /** Reads one page and discards responses from earlier searches or a closed dialog. */
  async function load(next = false) {
    const version = ++revision.current.value;
    setStatus("loading");
    setNextLink("");
    if (!next) setRows([]);
    const term = search.current?.value.trim() ?? "";
    const filter = term
      ? `&$filter=${encodeURIComponent(`contains(${info.PrimaryNameAttribute},${odataString(term)})`)}`
      : "";
    const path = next
      ? nextLink.slice(base.length)
      : `${info.EntitySetName}?$select=${info.PrimaryIdAttribute},${info.PrimaryNameAttribute}&$orderby=${info.PrimaryNameAttribute}${filter}`;
    try {
      if (next && !nextLink.startsWith(base)) throw new Error("Invalid page link.");
      const body = await request(path, {}, 25);
      if (version !== revision.current.value) return;
      const added = (body.value as Record<string, unknown>[]).map((row) => ({
        id: String(row[info.PrimaryIdAttribute]),
        name:
          typeof row[info.PrimaryNameAttribute] === "string"
            ? String(row[info.PrimaryNameAttribute])
            : strings.unnamedRecord,
        entityType: table,
      }));
      setRows((previous) => (next ? [...previous, ...added] : added));
      setNextLink(typeof body["@odata.nextLink"] === "string" ? body["@odata.nextLink"] : "");
      setStatus(added.length || (next && rows.length) ? "select" : "none");
    } catch (error) {
      if (version === revision.current.value) setStatus({ error: errorMessage(error) });
    }
  }

  const initialLoad = useRef(load);
  useEffect(() => {
    const pending = revision.current;
    const before = document.activeElement;
    const element = dialog.current;
    element?.showModal();
    search.current?.focus();
    void initialLoad.current();
    return () => {
      pending.value++;
      element?.close();
      if (before instanceof HTMLElement) before.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="pp-record-picker"
      aria-label={strings.pickerTitle(noun, article)}
      onCancel={(event) => {
        event.preventDefault();
        onClose([]);
      }}
    >
      <h2>{strings.pickerTitle(noun, article)}</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void load();
        }}
      >
        <input
          ref={search}
          type="search"
          aria-label={strings.pickerSearchLabel(noun)}
          placeholder={strings.pickerPlaceholder}
        />
        <button type="submit">{strings.search}</button>
      </form>
      <p role="status">
        {status === "loading"
          ? strings.loading
          : status === "select"
            ? strings.pickerSelect(noun, article)
            : status === "none"
              ? strings.noMatches
              : status.error}
      </p>
      <div className="pp-record-picker-results">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => {
              onClose([row]);
            }}
          >
            {row.name}
          </button>
        ))}
      </div>
      {nextLink && (
        <button type="button" onClick={() => void load(true)}>
          {strings.moreResults}
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          onClose([]);
        }}
      >
        {strings.cancel}
      </button>
    </dialog>
  );
}
