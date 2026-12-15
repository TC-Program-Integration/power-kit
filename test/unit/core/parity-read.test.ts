/**
 * Parity of the read operations: the same scenario runs against the native Xrm (the preview mock) and the
 * standalone client, and both must give the same result.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { bothSides } from "../../helpers/parity";
import { Ids } from "../../helpers/mockDataverse";

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Runs the scenario on both sides and returns both results. */
async function both<T>(scenario: (xrm: typeof Xrm) => Xrm.Async.PromiseLike<T> | Promise<T>) {
  const { native, standalone } = bothSides();
  return { native: await scenario(native.xrm), standalone: await scenario(standalone.xrm) };
}

describe("native and standalone Xrm give the same reads", () => {
  it("getGlobalContext exposes the client URL", async () => {
    const { native, standalone } = bothSides();
    expect(typeof native.xrm.Utility.getGlobalContext().getClientUrl()).toBe("string");
    expect(standalone.xrm.Utility.getGlobalContext().getClientUrl()).toBe("https://example.crm.dynamics.com");
  });

  it("getEntityMetadata returns the entity set and the key columns", async () => {
    const pick = async (xrm: typeof Xrm) => {
      const { EntitySetName, PrimaryIdAttribute, PrimaryNameAttribute } = await xrm.Utility.getEntityMetadata(
        "task",
        [],
      );
      return { EntitySetName, PrimaryIdAttribute, PrimaryNameAttribute };
    };
    const { native, standalone } = await both(pick);
    expect(standalone).toEqual(native);
    expect(native).toEqual({
      EntitySetName: "tasks",
      PrimaryIdAttribute: "activityid",
      PrimaryNameAttribute: "subject",
    });
  });

  it("retrieveRecord returns the selected columns", async () => {
    const { native, standalone } = await both((xrm) =>
      xrm.WebApi.retrieveRecord("account", Ids.account, "?$select=name"),
    );
    expect(standalone).toEqual(native);
    expect(native).toMatchObject({ name: "Air Test Ltd." });
  });

  it("retrieveRecord turns a lookup into its value and formatted value", async () => {
    const read = (xrm: typeof Xrm) =>
      xrm.WebApi.retrieveRecord("systemuser", Ids.user, "?$select=_businessunitid_value");
    const { native, standalone } = await both(read);
    expect(standalone).toEqual(native);
    expect(native).toMatchObject({ _businessunitid_value: "b0000000-0000-0000-0000-000000000001" });
  });

  it("retrieveMultipleRecords filters, orders and limits like the other side", async () => {
    const list = (xrm: typeof Xrm) =>
      xrm.WebApi.retrieveMultipleRecords("account", "?$select=name&$filter=statecode eq 0&$orderby=name desc&$top=1");
    const { native, standalone } = await both(list);
    expect(standalone.entities).toEqual(native.entities);
    expect(native.entities.map((row) => row.name)).toEqual(["Coastal Ferries Inc."]);
  });

  it("retrieveMultipleRecords with no query returns every row", async () => {
    const { native, standalone } = await both((xrm) => xrm.WebApi.retrieveMultipleRecords("account"));
    expect(standalone.entities).toEqual(native.entities);
    expect(native.entities).toHaveLength(3);
  });

  it("reading a missing record rejects on both sides", async () => {
    const { native, standalone } = bothSides();
    const missing = "a1000000-0000-0000-0000-0000000000ff";
    await expect(native.xrm.WebApi.retrieveRecord("account", missing)).rejects.toThrow();
    await expect(standalone.xrm.WebApi.retrieveRecord("account", missing)).rejects.toThrow();
  });
});
