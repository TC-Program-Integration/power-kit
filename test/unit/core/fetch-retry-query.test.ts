import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchWithRetry, parseRetryAfter } from "@core/fetchRetry";
import { retrieveAllRecords } from "@core/query";
import { installMockDataverse } from "../../helpers/mockDataverse";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("parseRetryAfter", () => {
  it("parses integer seconds, HTTP-date strings, and invalid values", () => {
    expect(parseRetryAfter("3")).toBe(3000);
    expect(parseRetryAfter("0")).toBe(0);
    const future = new Date(Date.now() + 5000).toUTCString();
    expect(parseRetryAfter(future)).toBeGreaterThanOrEqual(0);
    expect(parseRetryAfter(null)).toBeNull();
    expect(parseRetryAfter("not-a-date")).toBeNull();
  });
});

describe("fetchWithRetry", () => {
  it("retries 429 honoring Retry-After and succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("throttled", { status: 429, headers: { "Retry-After": "0" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWithRetry("https://example.test/api", {}, { maxRetries: 2, baseDelayMs: 1 });
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries 503 with exponential fallback and stops at maxRetries", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWithRetry("https://example.test/api", {}, { maxRetries: 1, baseDelayMs: 1 });
    expect(res.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry when options is false and honors AbortSignal", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("throttled", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWithRetry("https://example.test/api", {}, false);
    expect(res.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const controller = new AbortController();
    controller.abort(new Error("cancelled"));
    await expect(
      fetchWithRetry("https://example.test/api", {}, { maxRetries: 1, baseDelayMs: 50, signal: controller.signal }),
    ).rejects.toThrow("cancelled");
  });
});

describe("retrieveAllRecords", () => {
  it("follows @odata.nextLink across pages and respects maxPages and AbortSignal", async () => {
    installMockDataverse();
    const xrm = (window as unknown as { Xrm: typeof Xrm }).Xrm;
    vi.spyOn(xrm.WebApi, "retrieveMultipleRecords").mockResolvedValueOnce({
      entities: [{ accountid: "1" }],
      nextLink: "https://example.crm.dynamics.com/api/data/v9.2/accounts?$skiptoken=page2",
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            value: [{ accountid: "2" }],
            "@odata.nextLink": "https://example.crm.dynamics.com/api/data/v9.2/accounts?$skiptoken=page3",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ value: [{ accountid: "3" }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const rows = await retrieveAllRecords("account", "?$select=accountid", { maxPages: 5 });
    expect(rows).toEqual([{ accountid: "1" }, { accountid: "2" }, { accountid: "3" }]);

    const controller = new AbortController();
    controller.abort(new Error("stop"));
    await expect(retrieveAllRecords("account", "", { signal: controller.signal })).rejects.toThrow("stop");
  });
});
