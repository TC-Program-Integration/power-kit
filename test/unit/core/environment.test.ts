import { afterEach, describe, expect, it } from "vitest";
import { isNonProduction } from "@core";

/** The window, typed with the Xrm global the tests install on it. */
const xrmWindow = window as unknown as { Xrm?: unknown };

describe("isNonProduction", () => {
  const useOrg = (clientUrl: string, uniqueName = "") => {
    xrmWindow.Xrm = {
      WebApi: {},
      Utility: { getGlobalContext: () => ({ getClientUrl: () => clientUrl, organizationSettings: { uniqueName } }) },
    };
  };
  afterEach(() => {
    delete xrmWindow.Xrm;
  });

  it.each([
    ["https://contoso-dev.crm3.dynamics.com", "", true],
    ["https://contoso.crm3.dynamics.com", "contosouat01", false],
    ["https://contoso.crm3.dynamics.com", "contoso_uat01", true],
    ["https://devonshire.crm3.dynamics.com", "", false],
    ["https://contoso.crm3.dynamics.com", "", false],
    ["http://localhost:5600", "", true],
  ])("%s (%s) → %s", (url, name, expected) => {
    useOrg(url, name);
    expect(isNonProduction()).toBe(expected);
  });

  it("assumes production when the context cannot be read", () => {
    expect(isNonProduction()).toBe(false);
  });
});
