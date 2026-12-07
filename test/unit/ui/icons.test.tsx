import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as icons from "@ui/icons/icons";
import * as more from "@ui/icons/icons-more";

const all = Object.entries({ ...icons, ...more }).filter(([name]) => name.endsWith("Icon") && name !== "Icon");

describe("icons", () => {
  it("has the icons the kit lists", () => {
    expect(all.length).toBeGreaterThanOrEqual(20);
  });

  it.each(all)("%s draws a 16 px SVG that is hidden from screen readers without a title", (_name, Component) => {
    const { container } = render(<Component />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("width")).toBe("16");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    expect(svg?.querySelector("path, circle, rect, g")).not.toBeNull();
  });

  it("names the icon for a screen reader when a title is given", () => {
    const { getByRole } = render(<icons.CalendarIcon title="Calendar" />);
    expect(getByRole("img", { name: "Calendar" })).toBeTruthy();
  });
});
