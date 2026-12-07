/**
 * @file standaloneBatch.ts
 * @description Xrm.WebApi.online.executeMultiple for the standalone client, on the Web API
 * $batch endpoint: one multipart/mixed batch holding one change set, so the operations are
 * saved all or nothing. Only a single change set of create, update and delete requests is
 * supported, which is all executeBatch sends.
 */

import { BatchRequestError, type BatchResponse } from "./batchRequests";

const CRLF = "\r\n";

/** What the batch needs from the standalone client: URLs of tables and rows. */
export interface BatchContext {
  /** The Web API root, ending in "/". */
  base: string;
  /** The entity set name of a table. */
  entitySet: (table: string) => Promise<string>;
  /** "entityset(id)" for a row; rejects an id that is not a GUID. */
  recordPath: (table: string, id: string) => Promise<string>;
}

/** The members of a request object that the batch reads. */
interface RequestObject {
  etn?: string;
  id?: string;
  payload?: Record<string, unknown>;
  entityReference?: { entityType: string; id: string };
  getMetadata: () => { operationName: string };
}

/** One part of the Web API response, one HTTP response. */
interface ResponsePart {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  contentId?: string;
  body: string;
}

/** The HTTP request of one operation as a change set part. */
async function partOf(context: BatchContext, request: RequestObject, contentId: number): Promise<string> {
  const { base } = context;
  const name = request.getMetadata().operationName;
  let line: string;
  let extra: string[] = [];
  let body = "";
  if (name === "Create" && request.etn) {
    line = `POST ${base}${await context.entitySet(request.etn)}`;
    extra = ["Content-Type: application/json; type=entry"];
    body = JSON.stringify(request.payload ?? {});
  } else if (name === "Update" && request.etn && request.id) {
    line = `PATCH ${base}${await context.recordPath(request.etn, request.id)}`;
    // If-Match * makes a missing row an error instead of creating it (upsert)
    extra = ["Content-Type: application/json", "If-Match: *"];
    body = JSON.stringify(request.payload ?? {});
  } else if (name === "Delete" && request.entityReference) {
    const { entityType, id } = request.entityReference;
    line = `DELETE ${base}${await context.recordPath(entityType, id)}`;
  } else {
    throw new Error("Unsupported standalone operation.");
  }
  return [
    "Content-Type: application/http",
    "Content-Transfer-Encoding: binary",
    `Content-ID: ${contentId}`,
    "",
    `${line} HTTP/1.1`,
    ...extra,
    "",
    body,
  ].join(CRLF);
}

/** The multipart/mixed body of a batch holding one change set. */
export async function buildBatchBody(
  context: BatchContext,
  requests: RequestObject[],
  boundaries: { batch: string; changeSet: string },
): Promise<string> {
  const parts: string[] = [];
  for (const [index, request] of requests.entries()) parts.push(await partOf(context, request, index + 1));
  return [
    `--${boundaries.batch}`,
    `Content-Type: multipart/mixed; boundary=${boundaries.changeSet}`,
    "",
    ...parts.flatMap((part) => [`--${boundaries.changeSet}`, part]),
    `--${boundaries.changeSet}--`,
    `--${boundaries.batch}--`,
    "",
  ].join(CRLF);
}

/** Splits a $batch response into its HTTP responses, in order (change set parts included). */
export function parseBatchResponse(text: string): ResponsePart[] {
  const lines = text.split(/\r?\n/);
  const parts: ResponsePart[] = [];
  let contentId: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const contentIdLine = /^Content-ID:\s*(\S+)/i.exec(lines[i]);
    if (contentIdLine) contentId = contentIdLine[1];
    const status = /^HTTP\/1\.1 (\d{3}) ?(.*)$/.exec(lines[i]);
    if (!status) continue;
    const headers: Record<string, string> = {};
    for (i++; i < lines.length && lines[i] !== ""; i++) {
      const colon = lines[i].indexOf(":");
      if (colon > 0) headers[lines[i].slice(0, colon).trim()] = lines[i].slice(colon + 1).trim();
    }
    const body: string[] = [];
    for (i++; i < lines.length && !lines[i].startsWith("--"); i++) body.push(lines[i]);
    parts.push({ status: Number(status[1]), statusText: status[2], headers, contentId, body: body.join("\n").trim() });
    contentId = undefined;
    i--;
  }
  return parts;
}

/** The Dataverse message in an error part. */
function messageOf(part: ResponsePart): string {
  try {
    const parsed = JSON.parse(part.body) as { error?: { message?: string } };
    if (parsed.error?.message) return parsed.error.message;
  } catch {
    // Not JSON: fall back to the status
  }
  return `Dataverse request failed (${[part.status, part.statusText].filter(Boolean).join(" ")}).`;
}

/** A unique boundary for a multipart body. */
function boundary(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

/**
 * Sends the change set as one $batch request. Resolves with one response per request, in
 * order; rejects with a BatchRequestError (carrying the failed operation's index when the
 * response has its Content-ID) when any operation fails, in which case nothing is saved.
 */
export async function executeChangeSet(context: BatchContext, requests: unknown[]): Promise<BatchResponse[]> {
  if (requests.length !== 1 || !Array.isArray(requests[0])) {
    throw new Error("Unsupported standalone operation: send exactly one change set.");
  }
  const changeSet = requests[0] as RequestObject[];
  const boundaries = { batch: boundary("batch"), changeSet: boundary("changeset") };
  const response = await fetch(`${context.base}$batch`, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "Content-Type": `multipart/mixed; boundary="${boundaries.batch}"`,
      "OData-MaxVersion": "4.0",
      "OData-Version": "4.0",
    },
    body: await buildBatchBody(context, changeSet, boundaries),
  });
  const parts = parseBatchResponse(await response.text());
  const failed = parts.find((part) => part.status >= 400);
  if (failed) {
    const position = failed.contentId === undefined ? NaN : Number(failed.contentId) - 1;
    throw new BatchRequestError(messageOf(failed), Number.isInteger(position) ? position : undefined);
  }
  if (!response.ok) throw new BatchRequestError(`Dataverse request failed (${response.status}).`);
  return parts.map((part) => ({
    ok: true,
    status: part.status,
    statusText: part.statusText,
    headers: new Headers(part.headers),
  }));
}
