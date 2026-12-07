/**
 * @file navigation.ts
 * @description Opening a web resource as a dialog from a command, and reading what it was
 * opened with. The command and the page agree on one convention: the dialog receives the
 * source record as `table` and `id` in its `data` parameter.
 */

import { errorMessage } from "./errors";
import { currentUserLanguage, type UserLanguage } from "./user";
import { cleanGuid, getXrm } from "./xrm";

/** Text shown by a dialog or command in English, or in both English and French. */
export type DialogText = string | { readonly en: string; readonly fr: string };

/** The record a dialog was opened from. */
export interface SourceRecord {
  table: string;
  id: string;
}

/**
 * Options for openRecordDialog: the dialog's title and size (percent of the window) and extra URL parameters.
 */
export interface DialogOptions {
  title: DialogText;
  /** Percent of the window; defaults 60 x 70. */
  width?: number;
  height?: number;
  /** Extra values passed to the page, read back with readDialogData(). */
  extra?: Record<string, string>;
  /** Shown when the record is not saved yet. Default "Save the record first." (or its French form). */
  unsavedMessage?: DialogText;
}

/** Picks the signed-in user's language, falling back to "en" when unavailable. */
function dialogLanguage(): UserLanguage {
  try {
    return currentUserLanguage();
  } catch {
    return "en";
  }
}

/** Resolves a DialogText in the signed-in user's language. */
function resolveText(text: DialogText, language: UserLanguage): string {
  return typeof text === "string" ? text : text[language];
}

/**
 * Opens a web resource page as a centered modal dialog for the form's record. Asks the user
 * to save first when the record is new. Resolves when the dialog closes.
 *
 * @param formContext - The PrimaryControl passed by the command (CrmParameter PrimaryControl).
 * @param webResourceName - The page's web resource name, e.g. "new_/hello-dialog/dialog.html".
 */
export async function openRecordDialog(
  formContext: Xrm.FormContext | undefined,
  webResourceName: string,
  options: DialogOptions,
): Promise<void> {
  const entity = formContext?.data.entity;
  const id = entity?.getId();
  const table = entity?.getEntityName();
  if (!id || !table) {
    const language = dialogLanguage();
    const fallback = language === "fr" ? "Enregistrez d’abord l’enregistrement." : "Save the record first.";
    const text = options.unsavedMessage ? resolveText(options.unsavedMessage, language) : fallback;
    await getXrm().Navigation.openAlertDialog({ text });
    return;
  }
  await openDialog(webResourceName, { ...options, extra: { table, id: cleanGuid(id), ...options.extra } });
}

/**
 * Opens a web resource page as a centered modal dialog with no record, e.g. from a grid button that acts on
 * every row. The page reads `options.extra` with readDialogData(); readSourceRecord() throws there.
 * Resolves when the dialog closes. A dialog that cannot be opened is reported to the user.
 *
 * @param webResourceName - The page's web resource name, e.g. "new_/hello-dialog/dialog.html".
 */
export async function openDialog(webResourceName: string, options: DialogOptions): Promise<void> {
  const xrm = getXrm();
  const language = dialogLanguage();
  const title = resolveText(options.title, language);
  const data = new URLSearchParams(options.extra).toString();
  try {
    await xrm.Navigation.navigateTo(
      { pageType: "webresource", webresourceName: webResourceName, data },
      {
        target: 2,
        position: 1,
        width: { value: options.width ?? 60, unit: "%" },
        height: { value: options.height ?? 70, unit: "%" },
        title,
      },
    );
  } catch (error) {
    console.error("navigation: the dialog could not be opened:", error);
    await xrm.Navigation.openErrorDialog({
      message: language === "fr" ? `Impossible d’ouvrir ${title}.` : `${title} could not be opened.`,
      details: errorMessage(error),
    });
  }
}

/**
 * Opens a web resource page as a full page in the app's main area (not a dialog), e.g. a board or a report. The
 * page reads `extra` with readDialogData(). A page that cannot be opened is reported to the user.
 *
 * @param webResourceName - The page's web resource name, e.g. "new_/board/page.html".
 * @param extra - Values passed to the page in its `data` URL parameter.
 */
export async function openPage(webResourceName: string, extra?: Record<string, string>): Promise<void> {
  const xrm = getXrm();
  const language = dialogLanguage();
  const data = new URLSearchParams(extra).toString();
  try {
    await xrm.Navigation.navigateTo({ pageType: "webresource", webresourceName: webResourceName, data }, { target: 1 });
  } catch (error) {
    console.error("navigation: the page could not be opened:", error);
    await xrm.Navigation.openErrorDialog({
      message: language === "fr" ? "Impossible d’ouvrir la page." : "The page could not be opened.",
      details: errorMessage(error),
    });
  }
}

/** The values a dialog was opened with (its `data` URL parameter). */
export function readDialogData(search: string = window.location.search): URLSearchParams {
  return new URLSearchParams(new URLSearchParams(search).get("data") ?? "");
}

/** The source record a dialog was opened for. Throws when the page was opened without one. */
export function readSourceRecord(search?: string): SourceRecord {
  const data = readDialogData(search);
  const table = data.get("table");
  const id = data.get("id");
  if (!table || !id) throw new Error("This page must be opened from a record (no table or id was passed).");
  return { table, id: cleanGuid(id) };
}

/** Opens a record's main form, e.g. the record a dialog just created. */
export async function openRecord(table: string, id: string): Promise<void> {
  await getXrm().Navigation.openForm({ entityName: table, entityId: cleanGuid(id) });
}
