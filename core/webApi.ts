/**
 * @file webApi.ts
 * @description Helpers for Dataverse Web API values: lookups, formatted values, @odata.bind
 * paths, and requests the Xrm.WebApi wrapper does not cover (metadata endpoints).
 */

import { fetchWithRetry, type RetryOptions } from "./fetchRetry";
import { getXrm } from "./xrm";

/** Default Web API version for direct requests. */
export const WEB_API_VERSION = "v9.2";

const FORMATTED = "@OData.Community.Display.V1.FormattedValue";

/** A row from the Web API: property names to untyped values. Narrow a value (typeof) before using it. */
export type DataRecord = Record<string, unknown>;

/** "new_manager" → "_new_manager_value", the property a lookup is read from. */
export const lookupValueProperty = (column: string): string => `_${column}_value`;

/**
 * Reads a lookup from a retrieved record: its id and display name (formatted value).
 * Returns null when the lookup is empty. Request the "_<column>_value" property in $select.
 */
export function readLookup(record: DataRecord, column: string): { id: string; name: string } | null {
  const property = lookupValueProperty(column);
  const id = record[property];
  if (typeof id !== "string" || !id) return null;
  const name = record[`${property}${FORMATTED}`];
  return { id, name: typeof name === "string" ? name : "" };
}

/** A string property of a record, "" when it is missing or not text. */
export function textOf(record: DataRecord, property: string): string {
  const value = record[property];
  return typeof value === "string" ? value : "";
}

/** Returns the display text of a choice, lookup or date value ("formatted value"), if present. */
export function formattedValue(record: DataRecord, property: string): string | undefined {
  const value = record[`${property}${FORMATTED}`];
  return typeof value === "string" ? value : undefined;
}

/** "/entityset(id)": the value of an "<navigation>@odata.bind" property. */
export function bindPath(entitySetName: string, id: string): string {
  return `/${entitySetName}(${id.replace(/[{}]/g, "")})`;
}

/** Escapes a value for use inside single quotes in an OData $filter. */
export function odataString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

/**
 * Error raised for a failed direct Web API request, keeping the HTTP status.
 */
export class WebApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "WebApiError";
  }
}

/** Options for direct Web API requests (cancellation and 429/503 retry). */
export interface RequestOptions {
  signal?: AbortSignal;
  retry?: RetryOptions | false;
}

/**
 * GETs a Web API path relative to /api/data/<version>/ with the signed-in user's session.
 * Use for endpoints Xrm.WebApi does not wrap, such as EntityDefinitions.
 */
export async function getJson<T>(
  relativeUrl: string,
  version = WEB_API_VERSION,
  options: RequestOptions = {},
): Promise<T> {
  const clientUrl = getXrm().Utility.getGlobalContext().getClientUrl();
  const response = await fetchWithRetry(
    `${clientUrl}/api/data/${version}/${relativeUrl}`,
    {
      headers: {
        Accept: "application/json",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
        Prefer: 'odata.include-annotations="*"',
      },
      credentials: "same-origin",
    },
    options.retry === false ? false : { ...options.retry, signal: options.signal },
  );
  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      if (body.error?.message) message = body.error.message;
    } catch {
      // Keep the status text when the body is not JSON
    }
    throw new WebApiError(response.status, message);
  }
  return (await response.json()) as T;
}
