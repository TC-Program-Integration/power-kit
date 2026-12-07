import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { dayToDate } from "@ui/scheduler/logic/dates";
import { toLibraryEvents } from "@ui/scheduler/logic/events";
import { MoreContext } from "@ui/scheduler/MoreContext";
import { entry } from "@ui/scheduler/sample";
import { ShowMore } from "@ui/scheduler/ShowMore";

/** The "+N" button of the Thursday Nov 5 cell, with two hidden entries, and a spy for what it asks the calendar. */
function setup(day = "2026-11-05") {
  const actions = { onSelect: vi.fn() };
  const hidden = toLibraryEvents([
    entry({ id: "a", title: "TC-1 Montreal", start: day, end: day, colour: "blue" }),
    entry({ id: "b", title: "TC-2 Halifax", start: day, end: day, colour: "teal", flags: ["Overlap"], pending: true }),
  ]);
  render(
    <MoreContext value={actions}>
      <ShowMore slotDate={dayToDate(day)} count={hidden.length} remainingEvents={hidden} />
    </MoreContext>,
  );
  return actions;
}

describe("ShowMore: the +N button of a crowded day", () => {
  it("shows one button with the visible text +2 and an accessible label, and no list yet", () => {
    setup();
    const button = screen.getByRole("button", { name: /Show the 2 more entries of/ });
    expect(button).toHaveTextContent("+2");
    expect(button).toHaveAttribute("title", "+2 more");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("opens a list of only the entries that do not fit, with colour, pending and flags, and selects one", async () => {
    const actions = setup();
    await userEvent.click(screen.getByRole("button", { name: /Show the 2 more entries/ }));
    const list = screen.getByRole("group", { name: /Other entries of/ });
    const items = within(list).getAllByRole("button", { name: /^TC-/ });
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass("pp-sc-blue");
    expect(items[1]).toHaveClass("pp-sc-pending", "pp-sc-flagged");
    await userEvent.click(items[1]);
    expect(actions.onSelect).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("closes with Escape and with the Close button, and gives the focus back", async () => {
    setup();
    const opener = screen.getByRole("button", { name: /Show the 2 more entries/ });
    await userEvent.click(opener);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("group")).toBeNull();
    expect(opener).toHaveFocus();
    await userEvent.click(opener);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("opens the list to the left in the last columns of the week", () => {
    setup("2026-11-06");
    expect(screen.getByRole("button", { name: /Show the 2 more entries/ }).closest(".pp-sc-more")).toHaveClass(
      "pp-sc-more-left",
    );
  });
});
