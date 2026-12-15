/**
 * @file files.ts
 * @description Upload, download, and delete helpers for Dataverse File and Image columns
 * via the Web API `$value` endpoint (single-request limit: 128 MB).
 */

import { fetchWithRetry, type RetryOptions } from "./fetchRetry";
import { Metadata } from "./metadata";
import { WEB_API_VERSION, WebApiError } from "./webApi";
import { cleanGuid, getXrm } from "./xrm";

/** Maximum file size accepted by Dataverse's single-request `$value` upload (128 MB). */
export const MAX_SINGLE_FILE_BYTES = 128 * 1024 * 1024;

/** Options for file column requests. */
export interface FileRequestOptions {
  /** Optional AbortSignal. */
  signal?: AbortSignal;
  /** Retry configuration for HTTP 429 / 503 responses. */
  retry?: RetryOptions | false;
  /** Web API version, defaulting to v9.2. */
  version?: string;
}

/** A downloaded file column's binary content and filename (when provided by Dataverse). */
export interface DownloadedFile {
  blob: Blob;
  fileName: string | undefined;
}

/** Builds the `$value` URL for a table record's file column. */
async function fileColumnUrl(table: string, id: string, column: string, version: string): Promise<string> {
  const clientUrl = getXrm().Utility.getGlobalContext().getClientUrl().replace(/\/$/, "");
  const path = await Metadata.recordPath(table, cleanGuid(id));
  return `${clientUrl}/api/data/${version}${path}/${encodeURIComponent(column)}/$value`;
}

/** Reads a Dataverse error message from a failed response and throws WebApiError. */
async function throwFileError(response: Response): Promise<never> {
  let message = response.statusText || `File request failed (${response.status}).`;
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    if (body.error?.message) message = body.error.message;
  } catch {
    // Keep status text when body is not JSON
  }
  throw new WebApiError(response.status, message);
}

/** Parses the filename from a Content-Disposition header when present. */
function parseFileName(disposition: string | null): string | undefined {
  if (!disposition) return undefined;
  const star = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(disposition);
  if (star) return decodeURIComponent(star[1]);
  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(disposition);
  return plain?.[1];
}

/** Uploads binary content to a Dataverse File column via PATCH .../$value (up to 128 MB). */
export async function uploadFileColumn(
  table: string,
  id: string,
  column: string,
  fileName: string,
  data: Blob | ArrayBuffer | Uint8Array,
  options: FileRequestOptions = {},
): Promise<void> {
  const size = data instanceof Blob ? data.size : data.byteLength;
  if (size > MAX_SINGLE_FILE_BYTES) {
    throw new Error(`File "${fileName}" exceeds the 128 MB single-request Dataverse upload limit.`);
  }
  const url = await fileColumnUrl(table, id, column, options.version ?? WEB_API_VERSION);
  const body: BodyInit = data instanceof Uint8Array ? new Uint8Array(data) : data;
  const response = await fetchWithRetry(
    url,
    {
      method: "PATCH",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/octet-stream",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
        "x-ms-file-name": fileName,
      },
      body,
    },
    options.retry === false ? false : { ...options.retry, signal: options.signal },
  );
  if (!response.ok) await throwFileError(response);
}

/** Downloads a Dataverse File column's binary content via GET .../$value. */
export async function downloadFileColumn(
  table: string,
  id: string,
  column: string,
  options: FileRequestOptions = {},
): Promise<DownloadedFile> {
  const url = await fileColumnUrl(table, id, column, options.version ?? WEB_API_VERSION);
  const response = await fetchWithRetry(
    url,
    {
      method: "GET",
      credentials: "same-origin",
      headers: {
        Accept: "application/octet-stream",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
      },
    },
    options.retry === false ? false : { ...options.retry, signal: options.signal },
  );
  if (!response.ok) await throwFileError(response);
  return {
    blob: await response.blob(),
    fileName: parseFileName(response.headers.get("Content-Disposition")),
  };
}

/** Deletes/clears a Dataverse File column's content via DELETE .../$value. */
export async function deleteFileColumn(
  table: string,
  id: string,
  column: string,
  options: FileRequestOptions = {},
): Promise<void> {
  const url = await fileColumnUrl(table, id, column, options.version ?? WEB_API_VERSION);
  const response = await fetchWithRetry(
    url,
    {
      method: "DELETE",
      credentials: "same-origin",
      headers: {
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
      },
    },
    options.retry === false ? false : { ...options.retry, signal: options.signal },
  );
  if (!response.ok) await throwFileError(response);
}
