/**
 * @file batch.ts
 * @description All-or-nothing writes: many creates, updates and deletes in ONE Dataverse
 * transaction (one change set), for example everything a planning page changed before Save.
 */

import { BatchRequestError, createdId, responseMessage, toRequest, type BatchOperation } from "./batchRequests";
import { errorMessage } from "./errors";
import { getXrm } from "./xrm";

export type { BatchOperation } from "./batchRequests";

/** The most operations Dataverse accepts in one batch. */
export const MAX_BATCH_OPERATIONS = 1000;

/** The error for a failed batch: says that nothing was saved, and which operation failed when that is known. */
function failure(operations: BatchOperation[], reason: string, index: number | undefined, cause: unknown): Error {
  const operation = index === undefined ? undefined : operations[index];
  const which = operation ? `operation ${index} (${operation.kind}) failed: ` : "";
  const unknown = operation ? "" : " (Dataverse did not say which operation failed.)";
  return new Error(`Nothing was saved: ${which}${reason}${unknown}`, { cause });
}

/** The index a thrown error carries, when it is a valid position in the batch. */
function indexOf(error: unknown, size: number): number | undefined {
  const index = error instanceof BatchRequestError ? error.index : undefined;
  return index !== undefined && index >= 0 && index < size ? index : undefined;
}

/**
 * Applies every operation in ONE Dataverse transaction: either all of them are saved or none is.
 * Returns the ids of the created rows, in the order of the "create" operations.
 *
 * Throws "Nothing was saved: ..." when any operation fails, naming its zero-based index and kind
 * (when Dataverse says which one) and Dataverse's message. More than 1000 operations are refused,
 * not split, because splitting would break the all-or-nothing guarantee. An empty list returns []
 * without a request.
 *
 * @param operations - The writes, applied in this order.
 */
export async function executeBatch(operations: BatchOperation[]): Promise<string[]> {
  if (operations.length === 0) return [];
  if (operations.length > MAX_BATCH_OPERATIONS) {
    throw new Error(
      `A batch holds at most ${MAX_BATCH_OPERATIONS} operations but got ${operations.length}. ` +
        "It is not split, because the changes would no longer be saved all or nothing.",
    );
  }
  let responses: unknown[];
  try {
    // One array inside the outer array is one change set, which Dataverse runs as one transaction
    responses = await getXrm().WebApi.online.executeMultiple([operations.map(toRequest)]);
  } catch (error) {
    throw failure(operations, errorMessage(error), indexOf(error, operations.length), error);
  }
  const failed = responses.findIndex(
    (r) => typeof r === "object" && r !== null && (r as { ok?: unknown }).ok === false,
  );
  if (failed >= 0) {
    const reason = await responseMessage(responses[failed] as object);
    const index = responses.length === operations.length ? failed : undefined;
    throw failure(operations, reason, index, responses[failed]);
  }
  if (responses.length !== operations.length) {
    throw new Error(
      `Dataverse answered ${responses.length} results for ${operations.length} operations; the changes may have been saved. Reload to check.`,
    );
  }
  return operations.flatMap((operation, position) => {
    if (operation.kind !== "create") return [];
    const id = createdId(responses[position] as object);
    if (id === null) {
      throw new Error(
        `The changes were saved, but Dataverse did not return the id of the row created by operation ${position}.`,
      );
    }
    return [id];
  });
}
