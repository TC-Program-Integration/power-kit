/**
 * @file records.ts
 * @description Writing records: N:N links, and "create, then finish" with rollback so a
 * half-saved record is never left behind.
 */

import { errorMessage } from "./errors";
import { getXrm } from "./xrm";

/**
 * Links records through an N:N relationship in one Associate request.
 *
 * @param target - The record the others are linked to.
 * @param target.table - The table of that record.
 * @param target.id - The id of that record.
 * @param relationship - The relationship schema name (check it exists with Metadata.manyToMany).
 * @param related - The records to link.
 * @param related.table - The table of those records.
 * @param related.ids - Their ids.
 */
export async function associate(
  target: { table: string; id: string },
  relationship: string,
  related: { table: string; ids: string[] },
): Promise<void> {
  if (related.ids.length === 0) return;
  const request = {
    target: { entityType: target.table, id: target.id },
    relatedEntities: related.ids.map((id) => ({ entityType: related.table, id })),
    relationship,
    getMetadata: () => ({ boundParameter: null, parameterTypes: {}, operationType: 2, operationName: "Associate" }),
  };
  const response: unknown = await getXrm().WebApi.online.execute(request);
  if (typeof response === "object" && response !== null && "ok" in response && response.ok === false) {
    const { status, statusText } = response as { status?: number; statusText?: string };
    throw new Error(`Linking through ${relationship} failed (${status} ${statusText}).`);
  }
}

/**
 * Unlinks records from an N:N relationship via Disassociate requests.
 *
 * @param target - The record to unlink from.
 * @param target.table - The table of that record.
 * @param target.id - The id of that record.
 * @param relationship - The relationship schema name.
 * @param related - The related record ids to remove.
 * @param related.ids - The ids of the related records to unlink.
 */
export async function disassociate(
  target: { table: string; id: string },
  relationship: string,
  related: { ids: string[] },
): Promise<void> {
  for (const relatedEntityId of related.ids) {
    const request = {
      target: { entityType: target.table, id: target.id },
      relatedEntityId,
      relationship,
      getMetadata: () => ({
        boundParameter: null,
        parameterTypes: {},
        operationType: 2,
        operationName: "Disassociate",
      }),
    };
    const response: unknown = await getXrm().WebApi.online.execute(request);
    if (typeof response === "object" && response !== null && "ok" in response && response.ok === false) {
      const { status, statusText } = response as { status?: number; statusText?: string };
      throw new Error(`Unlinking through ${relationship} failed (${status} ${statusText}).`);
    }
  }
}

/**
 * Deletes a record by logical table name and GUID.
 *
 * @param table - The table's logical name.
 * @param id - The record's id.
 */
export async function deleteRecord(table: string, id: string): Promise<void> {
  await getXrm().WebApi.deleteRecord(table, id);
}

/**
 * Updates a record: only the columns in `payload` change. Fails when the record does not
 * exist (it never creates one). Use `executeBatch` to change several records all or nothing.
 *
 * @param table - The table's logical name.
 * @param id - The record's id.
 * @param payload - The columns to change, as in createRecord.
 */
export async function updateRecord(table: string, id: string, payload: Record<string, unknown>): Promise<void> {
  await getXrm().WebApi.updateRecord(table, id, payload);
}

/**
 * Creates a record, then runs `finish` (links, child records). If `finish` fails, the new
 * record is deleted again and the error is rethrown with a message saying whether the
 * delete worked.
 *
 * @returns The new record's id.
 */
export async function createThen(
  table: string,
  payload: Record<string, unknown>,
  finish: (id: string) => Promise<void>,
): Promise<string> {
  const xrm = getXrm();
  const { id } = await xrm.WebApi.createRecord(table, payload);
  try {
    await finish(id);
    return id;
  } catch (error) {
    let deleted = false;
    try {
      await xrm.WebApi.deleteRecord(table, id);
      deleted = true;
    } catch (deleteError) {
      console.error(`records: could not delete ${table} ${id} after a failed save:`, deleteError);
    }
    const reason = errorMessage(error);
    throw new Error(
      deleted
        ? `Nothing was saved: ${reason}`
        : `The record ${id} was created but not completed, and could not be removed: ${reason}`,
      { cause: error },
    );
  }
}
