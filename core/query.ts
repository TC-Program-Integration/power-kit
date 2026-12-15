/**
 * @file query.ts
 * @description Server-driven OData pagination helper for Dataverse Web API queries.
 */

import { type RetryOptions } from "./fetchRetry";
import { type DataRecord, getJson, WEB_API_VERSION } from "./webApi";
import { getXrm } from "./xrm";

/** Options for retrieveAllRecords pagination. */
export interface RetrieveAllOptions {
  /** Maximum number of pages to fetch before stopping (safety ceiling). Default 50. */
  maxPages?: number;
  /** Requested page size (Dataverse caps at 5,000). */
  pageSize?: number;
  /** Optional AbortSignal for cancelling between or during page requests. */
  signal?: AbortSignal;
  /** Retry configuration for subsequent nextLink page fetches. */
  retry?: RetryOptions | false;
}

/** Extracts the Web API relative path from a full @odata.nextLink URL. */
function relativeNextLink(nextLink: string, version: string): string {
  const marker = `/api/data/${version}/`;
  const index = nextLink.indexOf(marker);
  if (index >= 0) return nextLink.slice(index + marker.length);
  return nextLink.replace(/^\/+/, "");
}

/**
 * Retrieves all matching records by following Dataverse's `@odata.nextLink` across pages.
 * Do not combine `$top` in `query` with server-driven paging (Dataverse treats `$top` as a total ceiling).
 */
export async function retrieveAllRecords(
  table: string,
  query = "",
  options: RetrieveAllOptions = {},
): Promise<DataRecord[]> {
  const maxPages = options.maxPages ?? 50;
  const { pageSize, signal, retry } = options;
  const rows: DataRecord[] = [];
  if (signal?.aborted) throw signal.reason ?? new DOMException("Aborted", "AbortError");

  const first = (await getXrm().WebApi.retrieveMultipleRecords(table, query, pageSize)) as {
    entities: DataRecord[];
    nextLink?: string;
  };
  rows.push(...first.entities);
  let nextLink = first.nextLink;
  let pages = 1;

  while (nextLink && pages < maxPages) {
    if (signal?.aborted) throw signal.reason ?? new DOMException("Aborted", "AbortError");
    const body = await getJson<{ value?: DataRecord[]; "@odata.nextLink"?: string }>(
      relativeNextLink(nextLink, WEB_API_VERSION),
      WEB_API_VERSION,
      { signal, retry },
    );
    if (Array.isArray(body.value)) rows.push(...body.value);
    nextLink = typeof body["@odata.nextLink"] === "string" ? body["@odata.nextLink"] : undefined;
    pages++;
  }
  return rows;
}
