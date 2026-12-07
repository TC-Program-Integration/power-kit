/**
 * @file standaloneClient.ts
 * @description Dataverse access for navigation web resources without a parent Xrm object.
 * Uses ClientGlobalContext.js.aspx and the signed-in user's same-origin Web API session.
 * Implements only the client operations the standalone pages use.
 */

import { executeChangeSet } from "./standaloneBatch";
import { openStandaloneLookup, type StandaloneLookup } from "./standaloneLookup";
import { WebApiError } from "./webApi";

/** A Dataverse row as returned by the Web API. */
type Row = Record<string, unknown>;

/** Metadata needed for resolving logical table names to Web API paths and labelling pickers. */
type TableInfo = StandaloneLookup["info"];

/** Creates the limited client used by standalone pages; form and command clients stay native. */
export function standaloneClient(context: Xrm.GlobalContext): typeof Xrm {
  const base = `${context.getClientUrl()}/api/data/v9.2/`;
  const metadata = new Map<string, Promise<TableInfo>>();

  /** Sends an authenticated request and exposes Dataverse errors to the form. */
  async function request(path: string, init: RequestInit = {}, maxPageSize = 5000): Promise<Row> {
    const response = await fetch(`${base}${path}`, {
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
    // Callers URL-encode FetchXML themselves, as Xrm.WebApi requires, so the query is sent unchanged.
    const body = await request(`${(await entity(table)).EntitySetName}${query}`, {}, maxPageSize);
    return {
      entities: body.value ?? [],
      nextLink: body["@odata.nextLink"],
      fetchXmlPagingCookie: body["@Microsoft.Dynamics.CRM.fetchxmlpagingcookie"],
      moreRecords: body["@Microsoft.Dynamics.CRM.morerecords"],
    };
  }

  /** Executes the association operation used after creating a request. */
  async function execute(operation: {
    target: { entityType: string; id: string };
    relatedEntities: { entityType: string; id: string }[];
    relationship: string;
    getMetadata: () => { operationName: string };
  }) {
    if (operation.getMetadata().operationName !== "Associate") throw new Error("Unsupported standalone operation.");
    const relationship = await request(
      `RelationshipDefinitions(SchemaName='${operation.relationship}')/Microsoft.Dynamics.CRM.ManyToManyRelationshipMetadata?$select=Entity1LogicalName,Entity2LogicalName,Entity1NavigationPropertyName,Entity2NavigationPropertyName`,
    );
    const navigation =
      relationship.Entity1LogicalName === operation.target.entityType
        ? relationship.Entity1NavigationPropertyName
        : relationship.Entity2LogicalName === operation.target.entityType
          ? relationship.Entity2NavigationPropertyName
          : undefined;
    if (typeof navigation !== "string")
      throw new Error(`The relationship ${operation.relationship} could not be resolved.`);
    const target = await recordPath(operation.target.entityType, operation.target.id);
    for (const related of operation.relatedEntities) {
      await request(`${target}/${navigation}/$ref`, {
        method: "POST",
        body: JSON.stringify({ "@odata.id": `${base}${await recordPath(related.entityType, related.id)}` }),
      });
    }
    return { ok: true };
  }

  /** Opens the React lookup host when there is no native model-driven lookup. */
  async function lookupObjects(options: { entityTypes: string[] }): Promise<Xrm.LookupValue[]> {
    const table = options.entityTypes[0];
    return openStandaloneLookup({ table, info: await entity(table), base, request });
  }

  return {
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
        execute,
        executeMultiple: (requests: unknown[]) =>
          executeChangeSet(
            { base, entitySet: async (table) => (await entity(table)).EntitySetName, recordPath },
            requests,
          ),
      },
    },
  } as unknown as typeof Xrm;
}
