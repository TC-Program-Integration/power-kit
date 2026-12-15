/**
 * Parity of the write operations: the same create, update, delete, association and change set run against the
 * native Xrm (the preview mock) and the standalone client, and both must report the same writes.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { accountContacts, associateRequest, batchRequest, bothSides, type Side } from "../../helpers/parity";
import { Ids } from "../../helpers/mockDataverse";

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Runs the scenario on both sides; returns both results and what each wrote. */
async function both<T>(scenario: (xrm: typeof Xrm) => Xrm.Async.PromiseLike<T> | Promise<T>) {
  const { native, standalone } = bothSides((data) => {
    data.relationships = { tst_account_contact: accountContacts };
  });
  const run = async (side: Side) => ({ result: await scenario(side.xrm), writes: side.writes() });
  return { native: await run(native), standalone: await run(standalone) };
}

/** A create's id is new each time: compare its type and table, and that an id came back. */
const kind = (result: { id: string; entityType: string }) => ({ entityType: result.entityType, hasId: !!result.id });

describe("native and standalone Xrm make the same writes", () => {
  it("createRecord sends the same payload to the same table", async () => {
    const { native, standalone } = await both((xrm) => xrm.WebApi.createRecord("task", { subject: "Call back" }));
    expect(kind(standalone.result)).toEqual(kind(native.result));
    expect(standalone.writes).toEqual(native.writes);
    expect(native.writes).toEqual([
      { type: "createRecord", table: "task", id: "<new>", payload: { subject: "Call back" } },
    ]);
  });

  it("updateRecord sends the same payload for the same row", async () => {
    const { native, standalone } = await both((xrm) =>
      xrm.WebApi.updateRecord("account", Ids.account, { name: "Renamed" }),
    );
    expect(standalone.result).toEqual(native.result);
    expect(standalone.writes).toEqual(native.writes);
    expect(native.writes[0]).toMatchObject({ type: "updateRecord", table: "account", id: Ids.account });
  });

  it("deleteRecord removes the same row", async () => {
    const { native, standalone } = await both((xrm) => xrm.WebApi.deleteRecord("account", Ids.otherAccount));
    expect(standalone.result).toEqual(native.result);
    expect(standalone.writes).toEqual(native.writes);
  });

  it("an Associate request links the same records", async () => {
    const link = (xrm: typeof Xrm) =>
      xrm.WebApi.online.execute(
        associateRequest("tst_account_contact", ["account", Ids.account], [["contact", Ids.contact]]),
      );
    const { native, standalone } = await both(link);
    expect(standalone.writes).toEqual(native.writes);
    expect(native.writes).toEqual([
      { type: "Associate", table: "account", id: Ids.account, payload: [`contact:${Ids.contact}`] },
    ]);
  });

  it("executeMultiple saves a change set of a create, an update and a delete in order", async () => {
    const send = (xrm: typeof Xrm) =>
      xrm.WebApi.online.executeMultiple([
        [
          batchRequest("Create", "task", undefined, { subject: "One" }),
          batchRequest("Update", "account", Ids.account, { name: "Two" }),
          batchRequest("Delete", "account", Ids.otherAccount),
        ],
      ]);
    const { native, standalone } = await both(send);
    expect(standalone.result).toHaveLength(native.result.length);
    expect(standalone.writes).toEqual(native.writes);
    expect(native.writes.map((w) => w.type)).toEqual(["createRecord", "updateRecord", "deleteRecord"]);
  });
});
