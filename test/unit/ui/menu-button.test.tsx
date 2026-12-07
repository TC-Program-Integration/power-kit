import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuButton } from "@ui";

/** A menu with two actions; `onSelect` hears the chosen one. */
function setup() {
  const onSelect = vi.fn();
  render(
    <MenuButton
      label="More actions"
      icon={<span>...</span>}
      items={[
        { id: "print", label: "Print", onSelect: () => onSelect("print") },
        { id: "export", label: "Export", onSelect: () => onSelect("export") },
        { id: "share", label: "Share", onSelect: () => onSelect("share") },
      ]}
    />,
  );
  return { onSelect, user: userEvent.setup() };
}

describe("MenuButton", () => {
  it("is a closed menu button until clicked, then opens a menu with the focus on the first item", async () => {
    const { user } = setup();
    const button = screen.getByRole("button", { name: "More actions" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("menu")).toBeNull();
    await user.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu", { name: "More actions" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Print" }));
  });

  it("moves between the items with the arrow, Home and End keys, wrapping round", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Export" }));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Share" }));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Print" }));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Share" }));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Print" }));
  });

  it("runs the chosen item, closes, and gives the focus back to the button", async () => {
    const { onSelect, user } = setup();
    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Export" }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("export");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "More actions" }));
  });

  it("closes on Escape with the focus back on the button, and on a click outside", async () => {
    const { user } = setup();
    const button = screen.getByRole("button", { name: "More actions" });
    await user.click(button);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(button);
    await user.click(button);
    await user.click(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
