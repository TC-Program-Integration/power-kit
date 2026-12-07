/**
 * Tests for the standalone client: Web API calls made with the signed-in session, Dataverse errors,
 * the global context lookup, and rollback when a linked create fails.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { standaloneClient } from "@core/standaloneClient";
import { associate, createThen, getXrm, WebApiError } from "@core";

const id = "11111111-1111-1111-1111-111111111111";
const base = "https://example.crm.dynamics.com/api/data/v9.2/";
const context = { getClientUrl: () => "https://example.crm.dynamics.com" } as Xrm.GlobalContext;
const fetchMock = vi.fn();

it("updates a row with an authenticated PATCH and exposes write failures", async () => {
  fetchMock
    .mockResolvedValueOnce(response({ EntitySetName: "requests" }))
    .mockResolvedValueOnce(response({}, 204))
    .mockResolvedValueOnce(response({ error: { message: "Write permission denied" } }, 403));
  const client = standaloneClient(context);
  await client.WebApi.updateRecord("request", id, { approved: true });
  expect(fetchMock).toHaveBeenLastCalledWith(
    `${base}requests(${id})`,
    expect.objectContaining({
      method: "PATCH",
      credentials: "same-origin",
      body: JSON.stringify({ approved: true }),
    }),
  );
  await expect(client.WebApi.updateRecord("request", id, { approved: false })).rejects.toThrow(
    "Write permission denied",
  );
});

/** A minimal successful Dataverse response. */
function response(body: unknown = {}, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(body) };
}

beforeEach(() => {
  // Also drops once-values a failed test left queued, which clearAllMocks keeps
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("supports direct-navigation metadata, create, read and delete using the signed-in session", async () => {
  fetchMock
    .mockResolvedValueOnce(
      response({ EntitySetName: "requests", PrimaryIdAttribute: "requestid", PrimaryNameAttribute: "name" }),
    )
    .mockResolvedValueOnce(response({ requestid: id }, 201))
    .mockResolvedValueOnce(response({ name: "Saved request" }))
    .mockResolvedValueOnce(response({}, 204));
  const client = standaloneClient(context);
  expect(await client.WebApi.createRecord("request", { name: "Saved request" })).toMatchObject({ id });
  expect(await client.WebApi.retrieveRecord("request", id, "?$select=name")).toMatchObject({ name: "Saved request" });
  await client.WebApi.deleteRecord("request", id);
  expect(fetchMock).toHaveBeenCalledWith(
    `${base}requests?$select=requestid`,
    expect.objectContaining({
      method: "POST",
      credentials: "same-origin",
      body: JSON.stringify({ name: "Saved request" }),
    }),
  );
  expect(fetchMock).toHaveBeenCalledWith(`${base}requests(${id})`, expect.objectContaining({ method: "DELETE" }));
});

it("sends the caller's encoded FetchXML unchanged and preserves paging information", async () => {
  const crm = "@Microsoft.Dynamics.CRM.";
  const paging = { [`${crm}fetchxmlpagingcookie`]: "cookie", [`${crm}morerecords`]: true };
  fetchMock
    .mockResolvedValueOnce(response({ EntitySetName: "requests" }))
    .mockResolvedValueOnce(response({ value: [{ name: "Saved" }], ...paging }));
  const query = `?fetchXml=${encodeURIComponent('<fetch><entity name="request" /></fetch>')}`;
  const result = await standaloneClient(context).WebApi.retrieveMultipleRecords("request", query);
  expect(result.entities).toEqual([{ name: "Saved" }]);
  expect(result).toMatchObject({ fetchXmlPagingCookie: "cookie", moreRecords: true });
  expect(fetchMock).toHaveBeenLastCalledWith(`${base}requests${query}`, expect.anything());
});

it("keeps the HTTP status when a failed response's body is not JSON", async () => {
  fetchMock.mockResolvedValue({ ok: false, status: 401, json: () => Promise.reject(new SyntaxError("No JSON")) });
  const failure = standaloneClient(context).Utility.getEntityMetadata("request");
  await expect(failure).rejects.toBeInstanceOf(WebApiError);
  await expect(failure).rejects.toMatchObject({ status: 401, message: "Dataverse request failed (401)." });
});

it("surfaces Dataverse permission errors", async () => {
  fetchMock.mockResolvedValue(response({ error: { message: "Read permission denied" } }, 403));
  await expect(standaloneClient(context).Utility.getEntityMetadata("request")).rejects.toThrow(
    "Read permission denied",
  );
});

it("uses global context when there is no form or parent Xrm", () => {
  vi.stubGlobal("Xrm", undefined);
  vi.stubGlobal("GetGlobalContext", () => context);
  expect(getXrm().Utility.getGlobalContext()).toBe(context);
});

it("rolls back a newly created record when linking related records fails", async () => {
  const client = standaloneClient(context);
  vi.stubGlobal("Xrm", client);
  fetchMock.mockImplementation((url: string, init: RequestInit) => {
    if (url.includes("EntityDefinitions(LogicalName='request')"))
      return Promise.resolve(response({ EntitySetName: "requests", PrimaryIdAttribute: "requestid" }));
    if (url.includes("EntityDefinitions(LogicalName='mode')"))
      return Promise.resolve(response({ EntitySetName: "modes" }));
    if (url.includes("RelationshipDefinitions"))
      return Promise.resolve(response({ Entity1LogicalName: "request", Entity1NavigationPropertyName: "related" }));
    if (url.includes("/$ref")) return Promise.resolve(response({ error: { message: "Cannot link mode" } }, 403));
    if (init.method === "POST") return Promise.resolve(response({ requestid: id }, 201));
    if (init.method === "DELETE") return Promise.resolve(response({}, 204));
    throw new Error(`Unexpected request ${url}`);
  });
  await expect(
    createThen("request", {}, async (createdId) => {
      await associate({ table: "request", id: createdId }, "request_modes", { table: "mode", ids: [id] });
    }),
  ).rejects.toThrow("Nothing was saved");
  expect(fetchMock).toHaveBeenCalledWith(`${base}requests(${id})`, expect.objectContaining({ method: "DELETE" }));
});

it("creates a record and links related records through the actual relationship navigation property", async () => {
  vi.stubGlobal("Xrm", standaloneClient(context));
  fetchMock.mockImplementation((url: string) => {
    if (url.includes("EntityDefinitions(LogicalName='request')"))
      return Promise.resolve(response({ EntitySetName: "requests", PrimaryIdAttribute: "requestid" }));
    if (url.includes("EntityDefinitions(LogicalName='mode')"))
      return Promise.resolve(response({ EntitySetName: "modes" }));
    if (url.includes("RelationshipDefinitions"))
      return Promise.resolve(
        response({
          Entity1LogicalName: "mode",
          Entity2LogicalName: "request",
          Entity2NavigationPropertyName: "actual_modes",
        }),
      );
    if (url.includes("/$ref")) return Promise.resolve(response({}, 204));
    return Promise.resolve(response({ requestid: id }, 201));
  });
  expect(
    await createThen("request", { name: "New request" }, async (createdId) => {
      await associate({ table: "request", id: createdId }, "request_modes", { table: "mode", ids: [id] });
    }),
  ).toBe(id);
  expect(fetchMock).toHaveBeenCalledWith(
    `${base}requests(${id})/actual_modes/$ref`,
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ "@odata.id": `${base}modes(${id})` }),
    }),
  );
});
