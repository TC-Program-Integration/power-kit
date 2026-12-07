/**
 * @file user.ts
 * @description The signed-in user: id and name from the client context, and extra columns
 * of their systemuser record on request.
 */

import type { DataRecord } from "./webApi";
import { cleanGuid, getXrm } from "./xrm";

/** Dynamics' language code (LCID) for English. */
export const ENGLISH_LANGUAGE_ID = 1033;

/** Dynamics' language code (LCID) for French. */
export const FRENCH_LANGUAGE_ID = 1036;

/** The official languages supported by the core and the UI kit. */
export type UserLanguage = "en" | "fr";

/**
 * The signed-in user: id, name and the business unit they belong to.
 */
export interface CurrentUser {
  id: string;
  name: string;
}

/** The signed-in user's id (clean GUID) and full name. */
export function currentUser(): CurrentUser {
  const settings = getXrm().Utility.getGlobalContext().userSettings;
  return { id: cleanGuid(settings.userId), name: settings.userName };
}

/** The signed-in user's Dynamics language code (LCID), defaulting to 1033 (English). */
export function currentUserLanguageId(): number {
  const languageId = (getXrm().Utility.getGlobalContext().userSettings as { languageId?: unknown }).languageId;
  return typeof languageId === "number" ? languageId : ENGLISH_LANGUAGE_ID;
}

/** Whether the signed-in user's Dynamics interface is in French (1036) or English ("fr" or "en"). */
export function currentUserLanguage(): UserLanguage {
  return currentUserLanguageId() === FRENCH_LANGUAGE_ID ? "fr" : "en";
}

/**
 * A security role of the signed-in user: its id (clean GUID) and name.
 */
export interface UserRole {
  id: string;
  name: string;
}

/**
 * The security roles of the signed-in user, from the client context (no request). They include the roles
 * the user gets through their teams. Use it for an enable rule that shows a command to some roles only; the
 * privileges of the table stay the real access control.
 */
export function currentUserRoles(): UserRole[] {
  const roles = getXrm().Utility.getGlobalContext().userSettings.roles.get();
  return roles.map((role) => ({ id: cleanGuid(role.id), name: role.name ?? "" }));
}

/**
 * Whether the signed-in user has at least one of the named security roles. Names are compared
 * case-insensitively, as the app shows them.
 */
export function currentUserHasRole(...names: string[]): boolean {
  const wanted = new Set(names.map((name) => name.toLowerCase()));
  return currentUserRoles().some((role) => wanted.has(role.name.toLowerCase()));
}

/**
 * Reads columns of the signed-in user's systemuser record, e.g. ["title",
 * "internalemailaddress", "_businessunitid_value"]. Returns {} when it cannot be read
 * (some users cannot read their own record), so callers can fall back.
 */
export async function currentUserRecord(columns: string[]): Promise<DataRecord> {
  try {
    return await getXrm().WebApi.retrieveRecord("systemuser", currentUser().id, `?$select=${columns.join(",")}`);
  } catch (error) {
    console.warn("user: the user record could not be read:", error);
    return {};
  }
}
