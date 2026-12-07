/**
 * Tests for executeBatch on the native client: the request objects sent to
 * Xrm.WebApi.online.executeMultiple, created ids, atomic failure messages and the limits.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { executeBatch, MAX_BATCH_OPERATIONS, updateRecord, type BatchOperation } from "@core";
import { createdId, responseMessage, toRequest } from "@core/batchRequests";

const A = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const executeMultiple = vi.fn();
const updateMock = vi.fn();
/** The window, typed with the Xrm global the tests install on it. */
const xrmWindow = window as unknown as { Xrm?: unknown };
/** The fake Xrm the batch talks to, set on the global and on the window. */
let xrm: unknown;

/** A created-row response with the OData-EntityId header, as a Headers object or as a plain object. */
const created = (id: string, plain = false) => ({
  ok: true,
  status: 204,
  headers: plain
    ? { "odata-entityid": `https://org.crm.dynamics.com/api/data/v9.2/tasks(${id.toUpperCase()})` }
    : new Headers({ "OData-EntityId": `https://org.crm.dynamics.com/api/data/v9.2/tasks(${id})` }),
});
const updated = { ok: true, status: 204, headers: new Headers() };

const operations: BatchOperation[] = [
  { kind: "create", table: "task", payload: { subject: "One" } },
  { kind: "update", table: "task", id: A, payload: { subject: "Two" } },
  { kind: "create", table: "task", payload: { subject: "Three" } },
  { kind: "delete", table: "task", id: B },
];

beforeEach(() => {
  executeMultiple.mockReset();
  updateMock.mockReset();
  xrm = { WebApi: { online: { executeMultiple }, updateRecord: updateMock } };
  vi.stubGlobal("Xrm", xrm);
  xrmWindow.Xrm = xrm;
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete xrmWindow.Xrm;
});

describe("request objects", () => {
  it("builds the create, update and delete requests Xrm expects", () => {
    const [create, update, , remove] = operations.map(toRequest);
    expect(create).toEqual({ etn: "task", payload: { subject: "One" } });
    expect(update).toEqual({ etn: "task", id: A, payload: { subject: "Two" } });
    expect(remove).toEqual({ entityReference: { entityType: "task", id: B } });
    for (const [request, name] of [
      [create, "Create"],
      [update, "Update"],
      [remove, "Delete"],
    ] as const) {
      expect(request.getMetadata()).toEqual({
        boundParameter: null,
        parameterTypes: {},
        operationType: 2,
        operationName: name,
      });
    }
  });

  it("reads a created id from a Headers object, a plain object or the Location header", () => {
    expect(createdId(created(A))).toBe(A);
    expect(createdId(created(A, true))).toBe(A);
    expect(createdId({ headers: { Location: `x/tasks(${B})` } })).toBe(B);
    expect(createdId({ headers: new Headers() })).toBeNull();
    expect(createdId({})).toBeNull();
  });

  it("reads the message of a failed response, or falls back to its status", async () => {
    expect(await responseMessage({ json: async () => ({ error: { message: "Too long" } }) })).toBe("Too long");
    expect(
      await responseMessage({ status: 400, statusText: "Bad Request", json: () => Promise.reject(new Error()) }),
    ).toBe("400 Bad Request");
    expect(await responseMessage({})).toBe("Dataverse rejected the request.");
  });
});

describe("executeBatch", () => {
  it("sends one change set and returns the created ids in order", async () => {
    executeMultiple.mockResolvedValue([created(A), updated, created(B, true), updated]);
    expect(await executeBatch(operations)).toEqual([A, B]);
    expect(executeMultiple).toHaveBeenCalledTimes(1);
    const [requests] = executeMultiple.mock.calls[0];
    expect(requests).toHaveLength(1);
    expect(requests[0]).toHaveLength(4);
    expect(requests[0][1]).toEqual({ etn: "task", id: A, payload: { subject: "Two" } });
  });

  it("returns no ids when nothing is created", async () => {
    executeMultiple.mockResolvedValue([updated]);
    expect(await executeBatch([{ kind: "update", table: "task", id: A, payload: {} }])).toEqual([]);
  });

  it("returns [] for an empty list without a request", async () => {
    expect(await executeBatch([])).toEqual([]);
    expect(executeMultiple).not.toHaveBeenCalled();
  });

  it("refuses more than 1000 operations instead of splitting them", async () => {
    const many = Array.from(
      { length: MAX_BATCH_OPERATIONS + 1 },
      () => ({ kind: "delete", table: "task", id: A }) as const,
    );
    await expect(executeBatch(many)).rejects.toThrow(/at most 1000 operations but got 1001/);
    expect(executeMultiple).not.toHaveBeenCalled();
    executeMultiple.mockResolvedValue(many.slice(0, MAX_BATCH_OPERATIONS).map(() => updated));
    await expect(executeBatch(many.slice(0, MAX_BATCH_OPERATIONS))).resolves.toEqual([]);
  });

  it("names the failed operation when the second response is an error", async () => {
    const bad = {
      ok: false,
      status: 400,
      statusText: "Bad Request",
      json: async () => ({ error: { message: "Row is gone" } }),
    };
    executeMultiple.mockResolvedValue([created(A), bad, updated, updated]);
    await expect(executeBatch(operations)).rejects.toThrow(
      "Nothing was saved: operation 1 (update) failed: Row is gone",
    );
  });

  it("says Dataverse did not name the operation when the call is rejected", async () => {
    executeMultiple.mockRejectedValue({ errorCode: 2147746611, message: "Cannot update the row" });
    await expect(executeBatch(operations)).rejects.toThrow(
      "Nothing was saved: Cannot update the row (Dataverse did not say which operation failed.)",
    );
  });

  it("uses the index of an error that carries one, and ignores an invalid one", async () => {
    const { BatchRequestError } = await import("@core/batchRequests");
    executeMultiple.mockRejectedValueOnce(new BatchRequestError("Row is gone", 3));
    await expect(executeBatch(operations)).rejects.toThrow(
      "Nothing was saved: operation 3 (delete) failed: Row is gone",
    );
    executeMultiple.mockRejectedValueOnce(new BatchRequestError("Row is gone", 9));
    await expect(executeBatch(operations)).rejects.toThrow(/Dataverse did not say which operation/);
  });

  it("does not name an operation when an error response does not match the operations one to one", async () => {
    executeMultiple.mockResolvedValue([{ ok: false, status: 400, statusText: "Bad Request" }]);
    await expect(executeBatch(operations)).rejects.toThrow("Nothing was saved: 400 Bad Request (Dataverse did not say");
  });

  it("reports a response count that does not match, and a created row without an id", async () => {
    executeMultiple.mockResolvedValueOnce([updated]);
    await expect(executeBatch(operations)).rejects.toThrow(/answered 1 results for 4 operations/);
    executeMultiple.mockResolvedValueOnce([updated, updated, created(B), updated]);
    await expect(executeBatch(operations)).rejects.toThrow(/did not return the id of the row created by operation 0/);
  });
});

describe("updateRecord", () => {
  it("updates through Xrm.WebApi.updateRecord", async () => {
    updateMock.mockResolvedValue({ id: A, entityType: "task" });
    await updateRecord("task", A, { subject: "New" });
    expect(updateMock).toHaveBeenCalledWith("task", A, { subject: "New" });
  });
});
