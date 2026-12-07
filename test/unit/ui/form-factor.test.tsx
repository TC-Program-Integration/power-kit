import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { COMPACT_BELOW, DataTable, SHEET_BELOW, useFormFactor } from "@ui";

/** Draws the form factor as words. */
function Show() {
  const { narrow, compact, coarse } = useFormFactor();
  return <p>{[narrow && "narrow", compact && "compact", coarse && "coarse"].filter(Boolean).join(" ") || "wide"}</p>;
}

/** A matchMedia that answers from a width and a pointer, and can be told the screen changed. */
function screenOf(width: number, coarse: boolean) {
  const listeners = new Set<() => void>();
  const state = { width, coarse };
  window.matchMedia = ((query: string) => {
    const max = /max-width: (\d+)px/.exec(query);
    return {
      media: query,
      get matches() {
        return max ? state.width <= Number(max[1]) : query === "(pointer: coarse)" ? state.coarse : false;
      },
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    };
  }) as unknown as typeof window.matchMedia;
  return (next: Partial<typeof state>) => {
    Object.assign(state, next);
    listeners.forEach((listener) => {
      listener();
    });
  };
}

describe("useFormFactor", () => {
  afterEach(() => {
    Reflect.deleteProperty(window, "matchMedia");
  });

  it("tells a phone, a narrow pane and a laptop apart, and a finger from a mouse", () => {
    screenOf(390, true);
    const phone = render(<Show />);
    expect(screen.getByText("narrow compact coarse")).toBeTruthy();
    phone.unmount();
    screenOf(SHEET_BELOW - 1, false);
    const pane = render(<Show />);
    expect(screen.getByText("narrow")).toBeTruthy();
    pane.unmount();
    screenOf(SHEET_BELOW, false);
    render(<Show />);
    expect(screen.getByText("wide")).toBeTruthy();
    expect(COMPACT_BELOW).toBeLessThan(SHEET_BELOW);
  });

  it("follows the screen when it is turned or resized", () => {
    const change = screenOf(1200, false);
    render(<Show />);
    expect(screen.getByText("wide")).toBeTruthy();
    act(() => {
      change({ width: 420, coarse: true });
    });
    expect(screen.getByText("narrow compact coarse")).toBeTruthy();
  });

  it("says wide where the browser cannot tell", () => {
    render(<Show />);
    expect(screen.getByText("wide")).toBeTruthy();
  });
});

describe("DataTable on a narrow screen", () => {
  it("gives every cell the name of its column, for the card layout to show in front of the value", () => {
    render(
      <DataTable
        caption="Rows"
        rows={[{ id: "1", name: "Alpha", city: "Ottawa" }]}
        rowKey={(row) => row.id}
        columns={[
          { key: "name", header: "Name" },
          { key: "city", header: "City" },
        ]}
      />,
    );
    const cells = [...document.querySelectorAll("tbody td")].map((cell) => cell.getAttribute("data-label"));
    expect(cells).toEqual(["Name", "City"]);
  });
});
