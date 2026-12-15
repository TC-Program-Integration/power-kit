/**
 * @file useSaveBar.ts
 * @description The state machine of a form's bottom bar: loading, ready, saving, saved or failed,
 * and the status message for each. The page calls ready() / loadFailed() when it has loaded and
 * gives onSave its validation and write; SaveBar shows the result.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../../core";
import { type Localized, uiStrings } from "../i18n/strings";

/** What a successful save returns: the message to show and how to open the saved record. */
export interface SaveResult {
  /** Shown after saving; the default is the kit's Saved text. A function of the language redraws when the language changes. */
  message?: Localized;
  /** When given, an "Open the record" button runs it. */
  open?: () => unknown;
}

/** A status line: its text and whether it is an error. A function of the language redraws when the language changes. */
export interface Status {
  text: Localized;
  kind: "info" | "error";
}

/** Where the form is: loading, ready to save, failed to load, or saved. */
type Phase = "loading" | "ready" | "failed" | "saved";

/** What useSaveBar returns: the props for SaveBar and the methods a page calls. */
export interface SaveBarController {
  status: Status;
  saveDisabled: boolean;
  open: (() => unknown) | undefined;
  /** Runs onSave as if Save was clicked: busy state, then saved or failed. */
  save: () => Promise<void>;
  /** Enables Save once the page has loaded. */
  ready: () => void;
  /** Re-enables Save after a previous save when the user edits the form again. */
  markDirty: () => void;
  /** Shows that the page could not load; Save stays disabled. */
  loadFailed: (error: unknown) => void;
  /** Shows a message in the status line; a function of the language redraws when the language changes. */
  info: (message: Localized) => void;
  /** Shows an error in the status line; a function of the language redraws when the language changes. */
  error: (message: Localized) => void;
}

/** What onSave can use of the bar while it runs: show progress or a problem in the status line. */
export type SaveProgress = Pick<SaveBarController, "info" | "error">;

/**
 * The save bar's state. `onSave` validates and writes; return false to stop without saving
 * (validation showed its messages), or a SaveResult. Throwing shows "Saving failed: ..." and
 * lets the user retry. It receives the bar's info() and error() to report progress.
 */
export function useSaveBar(onSave: (bar: SaveProgress) => Promise<SaveResult | false | undefined>): SaveBarController {
  const [status, setStatus] = useState<Status>({ text: "", kind: "info" });
  const [phase, setPhase] = useState<Phase>("loading");
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState<{ run: () => unknown } | undefined>();
  const savingRef = useRef(false);
  // The latest onSave, so a save started from an old render still reads the current form.
  const onSaveRef = useRef(onSave);
  useEffect(() => {
    onSaveRef.current = onSave;
  });

  const info = useCallback((message: Localized) => {
    setStatus({ text: message, kind: "info" });
  }, []);
  const error = useCallback((message: Localized) => {
    setStatus({ text: message, kind: "error" });
  }, []);

  const save = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setStatus({ text: (language) => uiStrings[language].saving, kind: "info" });
    try {
      const result = await onSaveRef.current({ info, error });
      if (result === false) {
        setStatus({ text: "", kind: "info" });
        return;
      }
      setStatus({ text: result?.message ?? ((language) => uiStrings[language].saved), kind: "info" });
      setPhase("saved");
      const run = result?.open;
      if (run) setOpen({ run });
    } catch (failure) {
      console.error("useSaveBar: saving failed:", failure);
      const detail = errorMessage(failure);
      setStatus({ text: (language) => uiStrings[language].saveFailed(detail), kind: "error" });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [info, error]);

  return {
    status,
    saveDisabled: phase !== "ready" || saving,
    open: open?.run,
    save,
    ready: useCallback(() => {
      setPhase("ready");
    }, []),
    markDirty: useCallback(() => {
      setPhase((current) => (current === "saved" ? "ready" : current));
      setStatus((current) => (current.kind === "info" ? { text: "", kind: "info" } : current));
    }, []),
    loadFailed: useCallback((failure: unknown) => {
      console.error("useSaveBar: the page could not load:", failure);
      const detail = errorMessage(failure);
      setStatus({ text: (language) => uiStrings[language].loadFailed(detail), kind: "error" });
      setPhase("failed");
    }, []),
    info,
    error,
  };
}
