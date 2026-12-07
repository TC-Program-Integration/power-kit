import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog, Tabs } from "@ui";

describe("ConfirmDialog", () => {
  it("draws nothing while closed", () => {
    render(
      <ConfirmDialog open={false} title="Delete?" onConfirm={vi.fn()} onCancel={vi.fn()}>
        Sure?
      </ConfirmDialog>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is a named modal dialog, focused on Cancel, that confirms and cancels", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog open title="Delete?" confirmLabel="Delete" danger onConfirm={onConfirm} onCancel={onCancel}>
        This cannot be undone.
      </ConfirmDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Delete?" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("This cannot be undone.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass("pp-danger");
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("cancels on Escape, keeps Tab inside, and gives the focus back on close", async () => {
    function Page() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
          >
            Ask
          </button>
          <ConfirmDialog
            open={open}
            title="Sure?"
            onConfirm={() => {
              setOpen(false);
            }}
            onCancel={() => {
              setOpen(false);
            }}
          >
            Really?
          </ConfirmDialog>
        </>
      );
    }
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "OK" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Ask" })).toHaveFocus();
  });
});

const tabs = [
  { id: "one", label: "One", content: <input aria-label="first" /> },
  { id: "two", label: "Two", content: <p>Second</p> },
  { id: "three", label: "Three", content: <p>Third</p> },
];

describe("Tabs", () => {
  it("shows the first panel and switches on click, keeping the others mounted", async () => {
    const onChange = vi.fn();
    render(<Tabs label="Sections" tabs={tabs} onChange={onChange} />);
    expect(screen.getByRole("tablist", { name: "Sections" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "One" })).toBeVisible();
    await userEvent.type(screen.getByLabelText("first"), "typed");
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(onChange).toHaveBeenCalledWith("two");
    expect(screen.getByRole("tabpanel", { name: "Two" })).toBeVisible();
    expect(screen.queryByRole("tabpanel", { name: "One" })).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: "One" }));
    expect(screen.getByLabelText("first")).toHaveValue("typed");
  });

  it("moves with the arrow keys, Home and End, wrapping around", async () => {
    render(<Tabs label="Sections" tabs={tabs} initial="two" />);
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("tabindex", "-1");
    screen.getByRole("tab", { name: "Two" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "One" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
    await userEvent.keyboard("x");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
  });
});
