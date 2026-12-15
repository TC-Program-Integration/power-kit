/**
 * @file standaloneExecute.ts
 * @description Implements Xrm.WebApi.online.execute for the standalone client: Associate, Disassociate,
 * and Custom API Actions (operationType 0) / Functions (operationType 1).
 */

/** Minimal client capabilities required by standalone execute helpers. */
export interface ExecuteContext {
  base: string;
  request: (path: string, init?: RequestInit) => Promise<Record<string, unknown>>;
  recordPath: (table: string, id: string) => Promise<string>;
}

/** Shape of an operation passed to Xrm.WebApi.online.execute. */
export interface StandaloneOperation {
  target?: { entityType: string; id: string };
  relatedEntities?: { entityType: string; id: string }[];
  relatedEntityId?: string;
  relationship?: string;
  entity?: { entityType: string; id: string };
  getMetadata: () => {
    boundParameter?: string | null;
    operationType?: number;
    operationName: string;
  };
  [key: string]: unknown;
}

/** Resolves the collection-valued navigation property for an N:N relationship on `targetTable`. */
export async function resolveManyToManyNav(
  context: ExecuteContext,
  schemaName: string,
  targetTable: string,
): Promise<string> {
  const relationship = await context.request(
    `RelationshipDefinitions(SchemaName='${schemaName}')/Microsoft.Dynamics.CRM.ManyToManyRelationshipMetadata?$select=Entity1LogicalName,Entity2LogicalName,Entity1NavigationPropertyName,Entity2NavigationPropertyName`,
  );
  const navigation =
    relationship.Entity1LogicalName === targetTable
      ? relationship.Entity1NavigationPropertyName
      : relationship.Entity2LogicalName === targetTable
        ? relationship.Entity2NavigationPropertyName
        : undefined;
  if (typeof navigation !== "string") {
    throw new Error(`The relationship ${schemaName} could not be resolved.`);
  }
  return navigation;
}

/** Formats a primitive parameter value for an OData function URL segment. */
function formatFunctionValue(value: unknown): string {
  if (typeof value === "string") return `'${value.replace(/'/g, "''")}'`;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return encodeURIComponent(JSON.stringify(value));
}

/** Executes Associate, Disassociate, Action (0), or Function (1) against the Web API. */
export async function executeStandalone(
  context: ExecuteContext,
  operation: StandaloneOperation,
): Promise<{ ok: true; status: number; json: () => Promise<Record<string, unknown>> }> {
  const meta = operation.getMetadata();
  if (meta.operationName === "Associate" && operation.target && operation.relationship && operation.relatedEntities) {
    const navigation = await resolveManyToManyNav(context, operation.relationship, operation.target.entityType);
    const target = await context.recordPath(operation.target.entityType, operation.target.id);
    for (const related of operation.relatedEntities) {
      await context.request(`${target}/${navigation}/$ref`, {
        method: "POST",
        body: JSON.stringify({
          "@odata.id": `${context.base}${await context.recordPath(related.entityType, related.id)}`,
        }),
      });
    }
    return { ok: true, status: 204, json: () => Promise.resolve({}) };
  }
  if (
    meta.operationName === "Disassociate" &&
    operation.target &&
    operation.relationship &&
    operation.relatedEntityId
  ) {
    const navigation = await resolveManyToManyNav(context, operation.relationship, operation.target.entityType);
    const target = await context.recordPath(operation.target.entityType, operation.target.id);
    const relatedId = operation.relatedEntityId.replace(/[{}]/g, "");
    await context.request(`${target}/${navigation}(${relatedId})/$ref`, { method: "DELETE" });
    return { ok: true, status: 204, json: () => Promise.resolve({}) };
  }
  if (meta.operationType === 0 || meta.operationType === 1) {
    const params: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(operation)) {
      if (key !== "getMetadata" && key !== meta.boundParameter && typeof value !== "function") params[key] = value;
    }
    const prefix =
      meta.boundParameter && operation.entity
        ? `${await context.recordPath(operation.entity.entityType, operation.entity.id)}/Microsoft.Dynamics.CRM.`
        : "";
    if (meta.operationType === 0) {
      const body = await context.request(`${prefix}${meta.operationName}`, {
        method: "POST",
        body: JSON.stringify(params),
      });
      return { ok: true, status: 200, json: () => Promise.resolve(body) };
    }
    const args = Object.entries(params)
      .map(([k, v]) => `${k}=${formatFunctionValue(v)}`)
      .join(",");
    const body = await context.request(`${prefix}${meta.operationName}(${args})`);
    return { ok: true, status: 200, json: () => Promise.resolve(body) };
  }
  throw new Error("Unsupported standalone operation.");
}
