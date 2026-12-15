/**
 * @file standaloneBatch.ts
 * @description Xrm.WebApi.online.executeMultiple for the standalone client, on the Web API
 * $batch endpoint: one multipart/mixed batch holding one change set, so the operations are
 * saved all or nothing.
 */

import { BatchRequestError, type BatchResponse } from "./batchRequests";
import { batchErrorMessage, parseBatchResponse } from "./standaloneBatchParse";

export { parseBatchResponse } from "./standaloneBatchParse";

const CRLF = "\r\n";

/** What the batch needs from the standalone client: URLs of tables, rows, and N:N navigation properties. */
export interface BatchContext {
  /** The Web API root, ending in "/". */
  base: string;
  /** The entity set name of a table. */
  entitySet: (table: string) => Promise<string>;
  /** "entityset(id)" for a row; rejects an id that is not a GUID. */
  recordPath: (table: string, id: string) => Promise<string>;
  /** Resolves an N:N relationship schema name to its navigation property on `targetTable`. */
  manyToManyNav?: (relationship: string, targetTable: string) => Promise<string>;
}

/** The members of a request object that the batch reads. */
interface RequestObject {
  etn?: string;
  id?: string;
  payload?: Record<string, unknown>;
  entityReference?: { entityType: string; id: string };
  target?: { entityType: string; id: string };
  relatedEntities?: { entityType: string; id: string }[];
  relatedEntityId?: string;
  relationship?: string;
  getMetadata: () => { operationName: string };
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
    extra = ["Content-Type: application/json", "If-Match: *"];
    body = JSON.stringify(request.payload ?? {});
  } else if (name === "Delete" && request.entityReference) {
    line = `DELETE ${base}${await context.recordPath(request.entityReference.entityType, request.entityReference.id)}`;
  } else if (
    name === "Associate" &&
    request.target &&
    request.relationship &&
    request.relatedEntities?.[0] &&
    context.manyToManyNav
  ) {
    const nav = await context.manyToManyNav(request.relationship, request.target.entityType);
    const rel = request.relatedEntities[0];
    line = `POST ${base}${await context.recordPath(request.target.entityType, request.target.id)}/${nav}/$ref`;
    extra = ["Content-Type: application/json"];
    body = JSON.stringify({ "@odata.id": `${base}${await context.recordPath(rel.entityType, rel.id)}` });
  } else if (
    name === "Disassociate" &&
    request.target &&
    request.relationship &&
    request.relatedEntityId &&
    context.manyToManyNav
  ) {
    const nav = await context.manyToManyNav(request.relationship, request.target.entityType);
    const relId = request.relatedEntityId.replace(/[{}]/g, "");
    line = `DELETE ${base}${await context.recordPath(request.target.entityType, request.target.id)}/${nav}(${relId})/$ref`;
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
    throw new BatchRequestError(batchErrorMessage(failed), Number.isInteger(position) ? position : undefined);
  }
  if (!response.ok) throw new BatchRequestError(`Dataverse request failed (${response.status}).`);
  return parts.map((part) => ({
    ok: true,
    status: part.status,
    statusText: part.statusText,
    headers: new Headers(part.headers),
  }));
}
