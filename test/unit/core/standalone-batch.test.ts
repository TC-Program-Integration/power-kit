/**
 * Tests for the standalone client's updateRecord and executeMultiple: the PATCH with
 * If-Match, the multipart $batch body, and reading the multipart response (success and error).
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { standaloneClient } from "@core/standaloneClient";
import { executeBatch, type BatchOperation } from "@core";

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const C = "33333333-3333-3333-3333-333333333333";
const base = "https://example.crm.dynamics.com/api/data/v9.2/";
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
const createdPart = (contentId: number, id: string) => `--changesetresponse_x
Content-Type: application/http
Content-Transfer-Encoding: binary
Content-ID: ${contentId}

HTTP/1.1 204 No Content
OData-Version: 4.0
Location: ${base}tasks(${id})
OData-EntityId: ${base}tasks(${id})
`;
const plainPart = (contentId: number) => `--changesetresponse_x
Content-Type: application/http
Content-Transfer-Encoding: binary
Content-ID: ${contentId}

HTTP/1.1 204 No Content
OData-Version: 4.0
`;

const operations: BatchOperation[] = [
  { kind: "create", table: "task", payload: { subject: "One" } },
  { kind: "update", table: "task", id: A, payload: { subject: "Two" } },
  { kind: "delete", table: "task", id: B },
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

/** The arguments of the $batch request. */
const batchCall = () => fetchMock.mock.calls.find(([url]) => String(url).endsWith("$batch")) as [string, RequestInit];

it("updates a record with PATCH and If-Match * so a missing row is an error", async () => {
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(url.includes("EntityDefinitions") ? json(entityResponse) : json({}, 204)),
  );
  const result = await standaloneClient(context).WebApi.updateRecord("task", A, { subject: "New" });
  expect(result).toEqual({ id: A, entityType: "task" });
  const [url, init] = fetchMock.mock.calls.at(-1)!;
  expect(url).toBe(`${base}tasks(${A})`);
  expect(init).toMatchObject({ method: "PATCH", body: JSON.stringify({ subject: "New" }) });
  expect(init.headers).toMatchObject({ "If-Match": "*", "Content-Type": "application/json" });
});

it("sends one multipart batch with one change set and returns the created ids", async () => {
  const text = `--batchresponse_x
Content-Type: multipart/mixed; boundary=changesetresponse_x

${createdPart(1, C)}
${plainPart(2)}
${plainPart(3)}
--changesetresponse_x--
--batchresponse_x--
`;
  fetchMock.mockImplementation((url: string) =>
    Promise.resolve(url.includes("EntityDefinitions") ? json(entityResponse) : multipart(text)),
  );
  expect(await executeBatch(operations)).toEqual([C]);

  const [url, init] = batchCall();
  expect(url).toBe(`${base}$batch`);
  expect(init.method).toBe("POST");
  expect(init.credentials).toBe("same-origin");
  const type = (init.headers as Record<string, string>)["Content-Type"];
  const batch = /^multipart\/mixed; boundary="(batch_\w+)"$/.exec(type)![1];
  const lines = String(init.body).split("\r\n");
  const changeSet = /^Content-Type: multipart\/mixed; boundary=(changeset_\w+)$/.exec(lines[1])![1];
  expect(lines[0]).toBe(`--${batch}`);
  expect(lines.slice(-3)).toEqual([`--${changeSet}--`, `--${batch}--`, ""]);
  const body = String(init.body);
  const parts = body.split(`--${changeSet}\r\n`).slice(1);
  expect(parts).toHaveLength(3);
  const meta = "Content-Type: application/http\r\nContent-Transfer-Encoding: binary\r\n";
  expect(parts[0]).toBe(
    `${meta}Content-ID: 1\r\n\r\nPOST ${base}tasks HTTP/1.1\r\nContent-Type: application/json; type=entry\r\n\r\n{"subject":"One"}\r\n`,
  );
  expect(parts[1]).toBe(
    `${meta}Content-ID: 2\r\n\r\nPATCH ${base}tasks(${A}) HTTP/1.1\r\nContent-Type: application/json\r\nIf-Match: *\r\n\r\n{"subject":"Two"}\r\n`,
  );
  expect(parts[2].startsWith(`${meta}Content-ID: 3\r\n\r\nDELETE ${base}tasks(${B}) HTTP/1.1\r\n\r\n`)).toBe(true);
});
