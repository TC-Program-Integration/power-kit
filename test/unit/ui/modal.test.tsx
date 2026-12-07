import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@ui";

function setup(onClose = vi.fn()) {
  render(
    <>
      <button type="button">Opener</button>
      <Modal open title="Pick" closeLabel="Close" onClose={onClose}>
        <input aria-label="First" />
        <button type="button">Last</button>
      </Modal>
    </>,
  );
  return onClose;
}

describe("Modal", () => {
  it("is a labelled modal dialog, and draws nothing while closed", () => {
    setup();
    expect(screen.getByRole("dialog", { name: "Pick" })).toHaveAttribute("aria-modal", "true");
    render(
      <Modal open={false} title="Hidden" closeLabel="Close" onClose={vi.fn()}>
        x
      </Modal>,
    );
    expect(screen.queryByRole("dialog", { name: "Hidden" })).toBeNull();
  });

  it("starts the focus on the first control of the content and keeps Tab inside", async () => {
    setup();
    expect(screen.getByLabelText("First")).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
  });

  it("closes with Escape, the close button and a click on the backdrop, not on the dialog itself", async () => {
    const onClose = setup();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("dialog").parentElement!);
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
