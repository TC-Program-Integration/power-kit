import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { LanguageProvider, RecordPicker } from "@ui";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

describe("RecordPicker multi-select", () => {
  it("allows picking multiple records and confirming them together", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <LanguageProvider initial="en">
        <RecordPicker
          multiple
          lookup={{
            table: "account",
            base: "https://example.test/api/data/v9.2/",
            info: { EntitySetName: "accounts", PrimaryIdAttribute: "accountid", PrimaryNameAttribute: "name" },
            request: () =>
              Promise.resolve({
                value: [
                  { accountid: "1", name: "Alpha" },
                  { accountid: "2", name: "Beta" },
                ],
              }),
            resolve: () => {},
          }}
          onClose={onClose}
        />
      </LanguageProvider>,
    );
    await user.click(await screen.findByLabelText("Alpha"));
    await user.click(screen.getByLabelText("Beta"));
    await user.click(screen.getByRole("button", { name: "Confirm (2)" }));
    expect(onClose).toHaveBeenCalledWith([
      { id: "1", name: "Alpha", entityType: "account" },
      { id: "2", name: "Beta", entityType: "account" },
    ]);
  });
});
