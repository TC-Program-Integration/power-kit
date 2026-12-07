import { beforeEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { openStandaloneLookup } from "@core";
import { LanguageProvider } from "@ui";
import { StandaloneLookupHost } from "@ui/record-picker/StandaloneLookupHost";

const request = vi.fn();
const options = {
  table: "account",
  base: "https://org/api/",
  info: { EntitySetName: "accounts", PrimaryIdAttribute: "id", PrimaryNameAttribute: "name" },
  request,
};
beforeEach(() => {
  request.mockReset();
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
});

it("fails clearly without a mounted host", async () => {
  await expect(openStandaloneLookup(options)).rejects.toThrow("The record picker is not available. Refresh the page.");
});

it("says 'a record' when the table has no display name", async () => {
  request.mockResolvedValueOnce({ value: [] });
  render(<StandaloneLookupHost />);
  let selection!: Promise<Xrm.LookupValue[]>;
  act(() => {
    selection = openStandaloneLookup(options);
  });
  expect(await screen.findByRole("heading", { name: "Choose a record" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(await selection).toEqual([]);
});

it("words the picker in the page's language, using the table's French label", async () => {
  request.mockResolvedValueOnce({ value: [] });
  const DisplayName = {
    UserLocalizedLabel: { Label: "Plan" },
    LocalizedLabels: [
      { Label: "Plan", LanguageCode: 1033 },
      { Label: "Régime", LanguageCode: 1036 },
    ],
  };
  render(
    <LanguageProvider initial="fr">
      <StandaloneLookupHost />
    </LanguageProvider>,
  );
  let selection!: Promise<Xrm.LookupValue[]>;
  act(() => {
    selection = openStandaloneLookup({ ...options, info: { ...options.info, DisplayName } });
  });
  expect(await screen.findByRole("heading", { name: "Sélectionner : régime" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
  expect(await selection).toEqual([]);
});

it("loads more records without losing earlier results and cancels without a selection", async () => {
  request
    .mockResolvedValueOnce({
      value: [{ id: "one", name: "First" }],
      "@odata.nextLink": "https://org/api/accounts?$skip=1",
    })
    .mockResolvedValueOnce({ value: [{ id: "two" }] });
  render(<StandaloneLookupHost />);
  let selection!: Promise<Xrm.LookupValue[]>;
  act(() => {
    selection = openStandaloneLookup(options);
  });
  fireEvent.click(await screen.findByRole("button", { name: "More results" }));
  expect(await screen.findByRole("button", { name: "Unnamed record" })).toBeVisible();
  expect(screen.getByRole("button", { name: "First" })).toBeVisible();
  expect(request).toHaveBeenLastCalledWith("accounts?$skip=1", {}, 25);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(await selection).toEqual([]);
});

it("reports access errors, allows a retry and handles empty results and Escape", async () => {
  request.mockRejectedValueOnce(new Error("Access denied")).mockResolvedValueOnce({ value: [] });
  render(<StandaloneLookupHost />);
  let selection!: Promise<Xrm.LookupValue[]>;
  act(() => {
    selection = openStandaloneLookup(options);
  });
  await screen.findByText("Access denied");
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await screen.findByText("No matching records found.");
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { bubbles: true, cancelable: true }));
  expect(await selection).toEqual([]);
});

it("rejects a next-page link outside the current Dataverse session", async () => {
  request.mockResolvedValue({ value: [], "@odata.nextLink": "https://other/api/accounts" });
  render(<StandaloneLookupHost />);
  act(() => {
    void openStandaloneLookup(options);
  });
  fireEvent.click(await screen.findByRole("button", { name: "More results" }));
  await screen.findByText("Invalid page link.");
  expect(request).toHaveBeenCalledTimes(1);
});

it("discards a slow search after a newer search and resolves when the host unmounts", async () => {
  let finish!: (value: { value: { id: string; name: string }[] }) => void;
  request
    .mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    )
    .mockResolvedValueOnce({ value: [{ id: "new", name: "Latest" }] });
  const { unmount } = render(<StandaloneLookupHost />);
  let selection!: Promise<Xrm.LookupValue[]>;
  act(() => {
    selection = openStandaloneLookup(options);
  });
  await waitFor(() => {
    expect(request).toHaveBeenCalledTimes(1);
  });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await screen.findByRole("button", { name: "Latest" });
  await act(async () => {
    finish({ value: [{ id: "old", name: "Stale" }] });
  });
  expect(screen.queryByRole("button", { name: "Stale" })).toBeNull();
  unmount();
  expect(await selection).toEqual([]);
});
