/**
 * @file standaloneClient.ts
 * @description Dataverse access for navigation web resources without a parent Xrm object.
 * Uses ClientGlobalContext.js.aspx and the signed-in user's same-origin Web API session.
 */

import { fetchWithRetry } from "./fetchRetry";
import { executeChangeSet } from "./standaloneBatch";
import { executeStandalone, resolveManyToManyNav, type StandaloneOperation } from "./standaloneExecute";
import { openStandaloneLookup, type StandaloneLookup } from "./standaloneLookup";
import { standaloneNavigation } from "./standaloneNavigation";
import { WebApiError } from "./webApi";

/** A Dataverse row as returned by the Web API. */
type Row = Record<string, unknown>;

/** Metadata needed for resolving logical table names to Web API paths and labelling pickers. */
type TableInfo = StandaloneLookup["info"];

/** Creates the standalone client used by pages without a parent Xrm; form and command clients stay native. */
export function standaloneClient(context: Xrm.GlobalContext): typeof Xrm {
  const base = `${context.getClientUrl()}/api/data/v9.2/`;
  const metadata = new Map<string, Promise<TableInfo>>();

  /** Sends an authenticated request (with 429/503 retry) and exposes Dataverse errors to the form. */
  async function request(path: string, init: RequestInit = {}, maxPageSize = 5000): Promise<Row> {
    const response = await fetchWithRetry(`${base}${path}`, {
      ...init,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "OData-MaxVersion": "4.0",
        "OData-Version": "4.0",
        Prefer: `odata.include-annotations="*",return=representation,odata.maxpagesize=${maxPageSize}`,
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    if (response.status === 204) return {};
    if (!response.ok) {
      let message = `Dataverse request failed (${response.status}).`;
      try {
        const body = (await response.json()) as { error?: { message?: string } };
        if (body.error?.message) message = body.error.message;
      } catch {
        // Keep the status message when the body is not JSON (a sign-in page or an empty 401)
      }
      throw new WebApiError(response.status, message);
    }
    return (await response.json()) as Row;
  }

  /** Caches the entity set name and key columns, retrying failed metadata reads. */
  function entity(table: string): Promise<TableInfo> {
    if (!/^[a-z][a-z0-9_]*$/i.test(table)) throw new Error("Invalid table name.");
    let pending = metadata.get(table);
    if (!pending) {
      pending = request(
        `EntityDefinitions(LogicalName='${table}')?$select=EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute,DisplayName`,
      ) as unknown as Promise<TableInfo>;
      pending.catch(() => metadata.delete(table));
      metadata.set(table, pending);
    }
    return pending;
  }

  /** Resolves a record URL and rejects malformed IDs before making a request. */
  async function recordPath(table: string, rawId: string): Promise<string> {
    const id = rawId.replace(/[{}]/g, "");
    if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error("Invalid record ID.");
    return `${(await entity(table)).EntitySetName}(${id})`;
  }

  /** Normalizes Web API collection responses to the form's existing client interface. */
  async function retrieveMultipleRecords(table: string, query = "", maxPageSize = 5000) {
    const body = await request(`${(await entity(table)).EntitySetName}${query}`, {}, maxPageSize);
    return {
      entities: body.value ?? [],
      nextLink: body["@odata.nextLink"],
      fetchXmlPagingCookie: body["@Microsoft.Dynamics.CRM.fetchxmlpagingcookie"],
      moreRecords: body["@Microsoft.Dynamics.CRM.morerecords"],
    };
  }

  const execContext = { base, request, recordPath };

  /** Opens the React lookup host when there is no native model-driven lookup. */
  async function lookupObjects(options: { entityTypes: string[] }): Promise<Xrm.LookupValue[]> {
    const table = options.entityTypes[0];
    return openStandaloneLookup({ table, info: await entity(table), base, request });
  }

  return {
    Navigation: standaloneNavigation(context),
    Utility: { getGlobalContext: () => context, getEntityMetadata: entity, lookupObjects },
    WebApi: {
      retrieveMultipleRecords,
      retrieveRecord: async (table: string, id: string, query = "") =>
        request(`${await recordPath(table, id)}${query}`),
      createRecord: async (table: string, body: Row) => {
        const info = await entity(table);
        const created = await request(`${info.EntitySetName}?$select=${info.PrimaryIdAttribute}`, {
          method: "POST",
          body: JSON.stringify(body),
        });
        const id = created[info.PrimaryIdAttribute];
        if (typeof id !== "string") throw new Error("Dataverse did not return the new record's ID.");
        return { id, entityType: table };
      },
      updateRecord: async (table: string, id: string, body: Row) => {
        // If-Match * makes a missing row an error; without it PATCH would create the row (upsert)
        await request(await recordPath(table, id), {
          method: "PATCH",
          headers: { "If-Match": "*" },
          body: JSON.stringify(body),
        });
        return { id, entityType: table };
      },
      deleteRecord: async (table: string, id: string) => {
        await request(await recordPath(table, id), { method: "DELETE" });
        return { id, entityType: table };
      },
      online: {
        execute: (operation: StandaloneOperation) => executeStandalone(execContext, operation),
        executeMultiple: (requests: unknown[]) =>
          executeChangeSet(
            {
              base,
              entitySet: async (table) => (await entity(table)).EntitySetName,
              recordPath,
              manyToManyNav: (rel, targetTable) => resolveManyToManyNav(execContext, rel, targetTable),
            },
            requests,
          ),
      },
    },
  } as unknown as typeof Xrm;
}
