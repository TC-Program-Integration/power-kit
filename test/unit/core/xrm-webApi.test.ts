import { afterEach, describe, expect, it } from "vitest";
import { bindPath, cleanGuid, getJson, getXrm, odataString, readLookup, sameGuid, WebApiError } from "@core";
import { installMockDataverse } from "../../helpers/mockDataverse";

/** The window, typed with the Xrm global the tests install on it. */
const xrmWindow = window as unknown as { Xrm?: unknown };

afterEach(() => {
  delete xrmWindow.Xrm;
});

describe("getXrm", () => {
  it("throws a clear message outside Power Apps", () => {
    expect(() => getXrm()).toThrow(/Open this page from a model-driven app/);
  });

  it("returns the page's own Xrm", () => {
    installMockDataverse();
    expect(getXrm().WebApi).toBeDefined();
  });
});

describe("GUID helpers", () => {
  it("drops braces and lowercases", () => {
    expect(cleanGuid("{A1000000-0000-0000-0000-000000000001}")).toBe("a1000000-0000-0000-0000-000000000001");
  });

  it("compares ids whatever their form", () => {
    expect(sameGuid("{ABC}", "abc")).toBe(true);
    expect(sameGuid("abc", null)).toBe(false);
  });
});

describe("Web API values", () => {
  it("reads a lookup with its display name", () => {
    const record = { _ownerid_value: "u1", "_ownerid_value@OData.Community.Display.V1.FormattedValue": "Dana" };
    expect(readLookup(record, "ownerid")).toEqual({ id: "u1", name: "Dana" });
    expect(readLookup({}, "ownerid")).toBeNull();
  });

  it("builds bind paths and OData strings", () => {
    expect(bindPath("accounts", "{A1}")).toBe("/accounts(A1)");
    expect(odataString("O'Neil")).toBe("'O''Neil'");
  });

  it("raises WebApiError with the HTTP status", async () => {
    installMockDataverse();
    const error = await getJson("EntityDefinitions(LogicalName='nothere')").then(
      () => null,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(WebApiError);
    expect(error instanceof WebApiError && error.status).toBe(404);
  });
});
