/**
 * The native Xrm (the preview mock) and the standalone client (core/standaloneClient.ts) side by side, on the same
 * fixture data, so a test can run one scenario against both and compare what comes back and what was written.
 *
 *   const { native, standalone } = bothSides();
 *   const run = (xrm: typeof Xrm) => xrm.WebApi.retrieveRecord("account", Ids.account);
 *   expect(await run(standalone.xrm)).toEqual(await run(native.xrm));
 */
import { vi } from "vitest";
import { standaloneClient } from "@core/standaloneClient";
import { BASE, fakeDataverse, ORIGIN } from "./fakeDataverse";
import { installMockDataverse, loadFixture, type MockData, type MockWrite } from "./mockDataverse";

/** A write as both sides report it: creates have no comparable id, an association is reduced to what it links. */
export interface Write {
  type: string;
  table: string;
  id: string;
  payload?: unknown;
}

/** One way of reaching Dataverse. */
export interface Side {
  xrm: typeof Xrm;
  /** The creates, updates, deletes and associations so far, in order. */
  writes: () => Write[];
}

/** An N:N relationship in the fixture, for the association scenario. */
export const accountContacts = {
  Entity1LogicalName: "account",
  Entity2LogicalName: "contact",
  Entity1NavigationPropertyName: "account_contacts",
  Entity2NavigationPropertyName: "contact_accounts",
};

const clean = (id: string) => id.replace(/[{}]/g, "").toLowerCase();

function normalize(writes: MockWrite[]): Write[] {
  return writes.map(({ type, table, id, payload }) => {
    if (type === "createRecord") return { type, table, id: "<new>", payload };
    if (type === "Associate") {
      const related = (payload as { relatedEntities: { entityType: string; id: string }[] }).relatedEntities;
      return { type, table, id: clean(id), payload: related.map((r) => `${r.entityType}:${clean(r.id)}`) };
    }
    return { type, table, id: clean(id), payload };
  });
}

/** Installs both clients on the fixture data (changed by `edit`); call vi.unstubAllGlobals() afterwards. */
export function bothSides(edit?: (data: MockData) => void): { native: Side; standalone: Side } {
  const dv = installMockDataverse(edit);
  const nativeXrm = (window as unknown as { Xrm: typeof Xrm }).Xrm;
  const data = loadFixture();
  edit?.(data);
  const fake = fakeDataverse(data);
  vi.stubGlobal("fetch", fake.fetch);
  const context = { getClientUrl: () => ORIGIN } as Xrm.GlobalContext;
  return {
    native: { xrm: nativeXrm, writes: () => normalize(dv.writes()) },
    standalone: { xrm: standaloneClient(context), writes: () => normalize(fake.writes()) },
  };
}

/** The request object Xrm.WebApi.online.execute takes for linking records of an N:N relationship. */
export function associateRequest(relationship: string, target: [string, string], related: [string, string][]) {
  return {
    target: { entityType: target[0], id: target[1] },
    relatedEntities: related.map(([entityType, id]) => ({ entityType, id })),
    relationship,
    getMetadata: () => ({ operationName: "Associate" }),
  };
}

/** The request object executeMultiple takes for a create, update or delete. */
export function batchRequest(
  operation: "Create" | "Update" | "Delete",
  table: string,
  id?: string,
  payload?: Record<string, unknown>,
) {
  return {
    etn: table,
    id,
    payload,
    entityReference: { entityType: table, id },
    getMetadata: () => ({ operationName: operation }),
  };
}

export { BASE };
