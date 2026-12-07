/**
 * Tests for the standalone batch's failures: error parts with and without a Content-ID,
 * a response that is not multipart, unsupported requests and the response parser.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { standaloneClient } from "@core/standaloneClient";
import { parseBatchResponse } from "@core/standaloneBatch";
import { executeBatch, type BatchOperation } from "@core";

const A = "11111111-1111-1111-1111-111111111111";
const context = { getClientUrl: () => "https://example.crm.dynamics.com" } as Xrm.GlobalContext;
const fetchMock = vi.fn();

/** A JSON response. */
const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: () => Promise.resolve(body) });
/** A multipart $batch response with the CRLF line endings Dataverse uses. */
const multipart = (text: string, status = 200) => ({
  ok: status < 400,
  status,
  text: () => Promise.resolve(text.replace(/\n/g, "\r\n")),
});
const entityResponse = { EntitySetName: "tasks", PrimaryIdAttribute: "activityid" };

const operations: BatchOperation[] = [
  { kind: "create", table: "task", payload: { subject: "One" } },
  { kind: "update", table: "task", id: A, payload: { subject: "Two" } },
];

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation((url: string) =>
    url.includes("EntityDefinitions")
      ? Promise.resolve(json(entityResponse))
      : Promise.reject(new Error(`Unexpected ${url}`)),
  );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("Xrm", standaloneClient(context));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** The arguments of the $batch request, undefined when none was sent. */
const batchCall = () => fetchMock.mock.calls.find(([url]) => String(url).endsWith("$batch")) as [string, RequestInit];
it("reports the failed operation from the Content-ID of the error response", async () => {
  const text = `--batchresponse_x
Content-Type: multipart/mixed; boundary=changesetresponse_x

--changesetresponse_x
Content-Type: application/http
Content-Transfer-Encoding: binary
Content-ID: 2

HTTP/1.1 404 Not Found
Content-Type: application/json; odata.metadata=minimal

{"error":{"code":"0x80040217","message":"task With Id = ${A} Does Not Exist"}}
--changesetresponse_x--
--batchresponse_x--
`;
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(url.includes("EntityDefinitions") ? json(entityResponse) : multipart(text, 404)),
  );
  await expect(executeBatch(operations)).rejects.toThrow(
    `Nothing was saved: operation 1 (update) failed: task With Id = ${A} Does Not Exist`,
  );
});

it("reports an error without a Content-ID, and one whose body is not JSON, without an index", async () => {
  const error = (body: string) => `--batchresponse_x
Content-Type: application/http
Content-Transfer-Encoding: binary

HTTP/1.1 400 Bad Request
Content-Type: application/json

${body}
--batchresponse_x--
`;
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(
      url.includes("EntityDefinitions")
        ? json(entityResponse)
        : multipart(error('{"error":{"message":"A validation error occurred."}}'), 400),
    ),
  );
  await expect(executeBatch(operations)).rejects.toThrow(
    "Nothing was saved: A validation error occurred. (Dataverse did not say which operation failed.)",
  );
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(url.includes("EntityDefinitions") ? json(entityResponse) : multipart(error("oops"), 400)),
  );
  await expect(executeBatch(operations)).rejects.toThrow(
    "Nothing was saved: Dataverse request failed (400 Bad Request).",
  );
});

it("reports an HTTP failure that is not a multipart response", async () => {
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(url.includes("EntityDefinitions") ? json(entityResponse) : multipart("<html>Sign in</html>", 401)),
  );
  await expect(executeBatch(operations)).rejects.toThrow("Nothing was saved: Dataverse request failed (401).");
});

it("rejects a row id that is not a GUID before sending anything", async () => {
  await expect(executeBatch([{ kind: "update", table: "task", id: "nope", payload: {} }])).rejects.toThrow(
    "Invalid record ID",
  );
  expect(batchCall()).toBeUndefined();
});

it("supports only a single change set of create, update and delete", async () => {
  const { online } = standaloneClient(context).WebApi;
  await expect(online.executeMultiple([])).rejects.toThrow("exactly one change set");
  await expect(online.executeMultiple([{}, {}])).rejects.toThrow("exactly one change set");
  const retrieve = { getMetadata: () => ({ operationName: "Retrieve" }) };
  await expect(online.executeMultiple([[retrieve]])).rejects.toThrow("Unsupported standalone operation.");
});

it("parses a response with several parts, headers and an empty body", () => {
  const parts = parseBatchResponse(
    "--b\r\nContent-ID: 1\r\n\r\nHTTP/1.1 204 No Content\r\nOData-EntityId: x(1)\r\nbroken header\r\n\r\n--b--",
  );
  expect(parts).toEqual([
    { status: 204, statusText: "No Content", headers: { "OData-EntityId": "x(1)" }, contentId: "1", body: "" },
  ]);
  expect(parseBatchResponse("")).toEqual([]);
});
