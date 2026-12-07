import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { SegmentedControl } from "@ui";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
] as const;

/** A control that keeps its own choice, and says it. */
function Harness({ compact }: { compact?: boolean }) {
  const [value, setValue] = useState<"a" | "b" | "c">("a");
  return (
    <>
      <SegmentedControl label="Letters" value={value} options={options} onChange={setValue} compact={compact} />
      <p data-testid="chosen">{value}</p>
    </>
  );
}

describe("SegmentedControl", () => {
  it("is a radio group with the chosen button checked and the only tab stop", () => {
    render(<Harness />);
    expect(screen.getByRole("radiogroup", { name: "Letters" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Alpha" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Beta" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("radio", { name: "Alpha" }).tabIndex).toBe(0);
    expect(screen.getByRole("radio", { name: "Beta" }).tabIndex).toBe(-1);
  });

  it("chooses on a click and with the arrow, Home and End keys, wrapping round", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("radio", { name: "Beta" }));
    expect(screen.getByTestId("chosen").textContent).toBe("b");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTestId("chosen").textContent).toBe("c");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTestId("chosen").textContent).toBe("a");
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByTestId("chosen").textContent).toBe("c");
    await user.keyboard("{Home}");
    expect(screen.getByTestId("chosen").textContent).toBe("a");
    await user.keyboard("{End}");
    expect(screen.getByTestId("chosen").textContent).toBe("c");
  });

  it("keeps the words as the name of each button when only the icons show", () => {
    render(<Harness compact />);
    expect(screen.getByRole("radio", { name: "Beta" })).toBeTruthy();
    expect(screen.queryByText("Beta")).toBeNull();
  });
});
