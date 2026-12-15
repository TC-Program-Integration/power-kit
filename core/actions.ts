/**
 * @file actions.ts
 * @description Typed helpers for invoking Dataverse Custom APIs, Actions (operationType 0),
 * and Functions (operationType 1) through Xrm.WebApi.online.execute.
 */

import { cleanGuid, getXrm } from "./xrm";

/** OData parameter metadata entry expected by Xrm.WebApi.online.execute. */
export interface ParameterType {
  typeName: string;
  /** 0 = Unknown, 1 = PrimitiveType, 2 = ComplexType, 3 = EnumerationType, 4 = Collection, 5 = EntityType. */
  structuralProperty: 0 | 1 | 2 | 3 | 4 | 5;
}

/** Target record for a bound Custom API, Action, or Function. */
export interface BoundEntity {
  table: string;
  id: string;
}

/** Specification for executing a Dataverse Action, Custom API, or Function. */
export interface ActionSpec {
  /** Exact unique/logical name of the Custom API, Action, or Function. */
  name: string;
  /** Input parameters sent to the operation. */
  parameters?: Record<string, unknown>;
  /** Explicit OData parameter types; primitive values are inferred automatically when omitted. */
  parameterTypes?: Record<string, ParameterType>;
  /** Table and record id when the operation is bound to an entity; omit for global/unbound operations. */
  entity?: BoundEntity;
}

/** Infers an OData ParameterType for a JavaScript primitive value. */
function inferParameterType(value: unknown): ParameterType {
  if (typeof value === "boolean") return { typeName: "Edm.Boolean", structuralProperty: 1 };
  if (typeof value === "number") {
    return { typeName: Number.isInteger(value) ? "Edm.Int32" : "Edm.Double", structuralProperty: 1 };
  }
  return { typeName: "Edm.String", structuralProperty: 1 };
}

/** Builds the Xrm.WebApi.online.execute request object for an Action (0) or Function (1). */
function buildOperationRequest(spec: ActionSpec, operationType: 0 | 1): Record<string, unknown> {
  const parameters = spec.parameters ?? {};
  const parameterTypes: Record<string, ParameterType> = {};
  if (spec.entity) {
    parameterTypes.entity = { typeName: `mscrm.${spec.entity.table}`, structuralProperty: 5 };
  }
  for (const [key, value] of Object.entries(parameters)) {
    parameterTypes[key] = spec.parameterTypes?.[key] ?? inferParameterType(value);
  }
  return {
    ...parameters,
    ...(spec.entity ? { entity: { entityType: spec.entity.table, id: cleanGuid(spec.entity.id) } } : {}),
    getMetadata: () => ({
      boundParameter: spec.entity ? "entity" : null,
      parameterTypes,
      operationType,
      operationName: spec.name,
    }),
  };
}

/** Executes an Action or Function request and parses its JSON response when present. */
async function runOperation<T>(spec: ActionSpec, operationType: 0 | 1): Promise<T> {
  const response = (await getXrm().WebApi.online.execute(buildOperationRequest(spec, operationType))) as
    | {
        ok?: boolean;
        status?: number;
        statusText?: string;
        json?: () => Promise<unknown>;
      }
    | undefined;
  if (response?.ok === false) {
    throw new Error(`Dataverse operation ${spec.name} failed (${response.status ?? ""} ${response.statusText ?? ""}).`);
  }
  if (!response || response.status === 204 || typeof response.json !== "function") return undefined as T;
  return (await response.json()) as T;
}

/** Executes a Dataverse Action or Custom API Action (`operationType: 0`). */
export function executeAction<T = Record<string, unknown>>(spec: ActionSpec): Promise<T> {
  return runOperation<T>(spec, 0);
}

/** Executes a Dataverse Function or Custom API Function (`operationType: 1`). */
export function executeFunction<T = Record<string, unknown>>(spec: ActionSpec): Promise<T> {
  return runOperation<T>(spec, 1);
}
