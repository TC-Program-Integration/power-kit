import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { openStandaloneDialog } from "@core/standaloneNavigation";
import { StandaloneDialogHost } from "@ui/dialog/StandaloneDialogHost";
import { LanguageProvider } from "@ui/i18n/language";

describe("StandaloneDialogHost", () => {
  it("renders alert and error dialogs dispatched from standaloneNavigation and resolves on close", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider initial="en">
        <StandaloneDialogHost />
      </LanguageProvider>,
    );

    const alertPromise = openStandaloneDialog({
      kind: "alert",
      title: "Heads up",
      text: "Save the record first.",
      confirmButtonLabel: "Got it",
    });
    expect(await screen.findByText("Save the record first.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Got it" }));
    await expect(alertPromise).resolves.toEqual({ confirmed: true });

    const errorPromise = openStandaloneDialog({
      kind: "error",
      text: "Could not open dialog.",
      details: "HTTP 500",
    });
    expect(await screen.findByText("HTTP 500")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "OK" }));
    await expect(errorPromise).resolves.toEqual({ confirmed: true });
  });
});
