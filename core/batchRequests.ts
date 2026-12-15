/**
 * @file batchRequests.ts
 * @description The pieces of an atomic batch: the operation types, the request objects that
 * Xrm.WebApi.online.executeMultiple accepts, and reading a created row's id from a response.
 * The shapes follow the Microsoft Learn pages for Xrm.WebApi.online.execute (CRUD requests)
 * and Xrm.WebApi.online.executeMultiple.
 */

/** A row's column values, as sent to Dataverse. */
export type BatchPayload = Record<string, unknown>;

/** One write in a batch: create, update, delete, associate, or disassociate. */
export type BatchOperation =
  | { kind: "create"; table: string; payload: BatchPayload }
  | { kind: "update"; table: string; id: string; payload: BatchPayload }
  | { kind: "delete"; table: string; id: string }
  | {
      kind: "associate";
      target: { table: string; id: string };
      relationship: string;
      related: { table: string; id: string };
    }
  | {
      kind: "disassociate";
      target: { table: string; id: string };
      relationship: string;
      relatedId: string;
    };

/** The part of a response that the batch reads: Xrm's own response and the standalone one both have it. */
export interface BatchResponse {
  ok?: boolean;
  status?: number;
  statusText?: string;
  headers?: unknown;
  json?: () => Promise<unknown>;
}

/** Raised when a batch fails; `index` is the zero-based operation that failed, when it is known. */
export class BatchRequestError extends Error {
  constructor(
    message: string,
    public readonly index?: number,
  ) {
    super(message);
    this.name = "BatchRequestError";
  }
}

/** The metadata Xrm reads from every CRUD request object (operationType 2 is CRUD). */
function crudMetadata(operationName: "Create" | "Update" | "Delete" | "Associate" | "Disassociate") {
  return { boundParameter: null, parameterTypes: {}, operationType: 2, operationName };
}

/** A Create request: `etn` is the table, `payload` the columns. */
export class CreateRequest {
  constructor(
    public readonly etn: string,
    public readonly payload: BatchPayload,
  ) {}

  /** Tells Xrm which operation this is. A prototype method, as the Microsoft examples have it. */
  getMetadata() {
    return crudMetadata("Create");
  }
}

/** An Update request: `etn` is the table, `id` the row, `payload` the columns to change. */
export class UpdateRequest {
  constructor(
    public readonly etn: string,
    public readonly id: string,
    public readonly payload: BatchPayload,
  ) {}

  /** Tells Xrm which operation this is. */
  getMetadata() {
    return crudMetadata("Update");
  }
}

/** A Delete request: `entityReference` names the table and the row. */
export class DeleteRequest {
  constructor(public readonly entityReference: { entityType: string; id: string }) {}

  /** Tells Xrm which operation this is. */
  getMetadata() {
    return crudMetadata("Delete");
  }
}

/** An Associate request linking one related record through an N:N relationship. */
export class AssociateRequest {
  constructor(
    public readonly target: { entityType: string; id: string },
    public readonly relatedEntities: { entityType: string; id: string }[],
    public readonly relationship: string,
  ) {}

  /** Tells Xrm which operation this is. */
  getMetadata() {
    return crudMetadata("Associate");
  }
}

/** A Disassociate request unlinking one related record from an N:N relationship. */
export class DisassociateRequest {
  constructor(
    public readonly target: { entityType: string; id: string },
    public readonly relatedEntityId: string,
    public readonly relationship: string,
  ) {}

  /** Tells Xrm which operation this is. */
  getMetadata() {
    return crudMetadata("Disassociate");
  }
}

/** One request object for an operation, in the shape Xrm.WebApi.online.executeMultiple takes. */
export function toRequest(
  operation: BatchOperation,
): CreateRequest | UpdateRequest | DeleteRequest | AssociateRequest | DisassociateRequest {
  switch (operation.kind) {
    case "create":
      return new CreateRequest(operation.table, operation.payload);
    case "update":
      return new UpdateRequest(operation.table, operation.id, operation.payload);
    case "delete":
      return new DeleteRequest({ entityType: operation.table, id: operation.id });
    case "associate":
      return new AssociateRequest(
        { entityType: operation.target.table, id: operation.target.id },
        [{ entityType: operation.related.table, id: operation.related.id }],
        operation.relationship,
      );
    case "disassociate":
      return new DisassociateRequest(
        { entityType: operation.target.table, id: operation.target.id },
        operation.relatedId,
        operation.relationship,
      );
  }
}

/** Reads a header from a Headers object or from a plain object, ignoring the case of the name. */
function readHeader(headers: unknown, name: string): string | undefined {
  if (typeof headers !== "object" || headers === null) return undefined;
  const { get } = headers as { get?: unknown };
  if (typeof get === "function") {
    const value: unknown = get.call(headers, name);
    return typeof value === "string" ? value : undefined;
  }
  const key = Object.keys(headers).find((candidate) => candidate.toLowerCase() === name.toLowerCase());
  const value = key === undefined ? undefined : (headers as Record<string, unknown>)[key];
  return typeof value === "string" ? value : undefined;
}

/** The id of the row a Create response made, from its OData-EntityId (or Location) header; null when absent. */
export function createdId(response: BatchResponse): string | null {
  const url = readHeader(response.headers, "OData-EntityId") ?? readHeader(response.headers, "Location");
  return url?.match(/\(([0-9a-f-]{36})\)\s*$/i)?.[1].toLowerCase() ?? null;
}

/** The Dataverse message of a failed response, or its status text when the body has none. */
export async function responseMessage(response: BatchResponse): Promise<string> {
  try {
    const body = (await response.json?.()) as { error?: { message?: string } } | undefined;
    if (body?.error?.message) return body.error.message;
  } catch {
    // Keep the status text when the body is not JSON
  }
  return `${response.status ?? ""} ${response.statusText ?? ""}`.trim() || "Dataverse rejected the request.";
}
