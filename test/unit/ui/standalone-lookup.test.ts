/**
 * Tests for the standalone record picker: the lookup host opened by the standalone client, searching
 * accessible records, and returning the selected record.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, render } from "@testing-library/react";
import { createElement } from "react";
import { StandaloneLookupHost } from "@ui/record-picker/StandaloneLookupHost";
import { standaloneClient } from "@core/standaloneClient";

const id = "11111111-1111-1111-1111-111111111111";
const base = "https://example.crm.dynamics.com/api/data/v9.2/";
const context = { getClientUrl: () => "https://example.crm.dynamics.com" } as Xrm.GlobalContext;
const fetchMock = vi.fn();

/** A minimal successful Dataverse response. */
function response(body: unknown = {}, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(body) };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.remove();
  });
});

it("opens the standalone record picker, searches accessible records and returns a selection", async () => {
  render(createElement(StandaloneLookupHost));
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value() {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value() {
      this.open = false;
    },
  });
  fetchMock
    .mockResolvedValueOnce(
      response({
        EntitySetName: "accounts",
        PrimaryIdAttribute: "accountid",
        PrimaryNameAttribute: "name",
        DisplayName: { UserLocalizedLabel: { Label: "Account" } },
      }),
    )
    .mockResolvedValueOnce(response({ value: [{ accountid: id, name: "Contoso 10" }] }))
    .mockResolvedValueOnce(response({ value: [{ accountid: id, name: "Contoso 10" }] }));
  const selected = standaloneClient(context).Utility.lookupObjects({
    entityTypes: ["account"],
    allowMultiSelect: false,
  });
  await screen.findByRole("button", { name: "Contoso 10" }, { timeout: 5000 });
  expect(fetchMock).toHaveBeenNthCalledWith(
    1,
    `${base}EntityDefinitions(LogicalName='account')?$select=EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute,DisplayName`,
    expect.anything(),
  );
  expect(screen.getByRole("heading", { name: "Choose an account" })).toBeVisible();
  fireEvent.change(screen.getByRole("searchbox", { name: "Search account records" }), {
    target: { value: "O'Hare & Sons" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  const button = await screen.findByRole("button", { name: "Contoso 10" }, { timeout: 5000 });
  expect(fetchMock).toHaveBeenLastCalledWith(
    `${base}accounts?$select=accountid,name&$orderby=name&$filter=${encodeURIComponent("contains(name,'O''Hare & Sons')")}`,
    expect.anything(),
  );
  fireEvent.click(button);
  expect(await selected).toEqual([{ id, name: "Contoso 10", entityType: "account" }]);
  await waitFor(() => {
    expect(document.querySelector("dialog")).toBeNull();
  });
});
