import { act, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { entry, sampleResources } from "@ui/scheduler/sample";
import { TeamGrid, type TeamGridProps } from "@ui/scheduler/team/TeamGrid";

// An entry in the first week, so it is on the grid whether it shows 1, 2 or 4 weeks.
const early = entry({
  id: "e",
  title: "Early",
  start: "2026-11-03",
  end: "2026-11-04",
  resourceIds: ["ben"],
  editable: true,
});
const visit = (end: string) =>
  entry({ id: "v", title: "Visit", start: "2026-11-10", end, resourceIds: ["ben"], editable: true });

/** The grid with the given entries. */
const grid = (events: ReturnType<typeof visit>[], days = 14): ReactElement => {
  const props: TeamGridProps = {
    events,
    resources: sampleResources,
    from: "2026-11-01",
    days,
    today: "2026-11-04",
    onNavigate: vi.fn(),
    onWeeks: vi.fn(),
  };
  return <TeamGrid {...props} />;
};

describe("the motion of the bars of the team grid", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.matchMedia = ((query: string) => ({ matches: false, media: query })) as typeof window.matchMedia;
  });
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, "matchMedia");
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("keeps a bar that goes away (a change taken back) in its place while it leaves, then removes it", () => {
    const { container, rerender } = render(grid([visit("2026-11-11")]));
    expect(container.querySelector(".pp-tg-bar")).not.toBeNull();
    rerender(grid([]));
    expect(container.querySelector(".pp-tg-bar.is-leaving")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelector(".pp-tg-bar")).toBeNull();
  });

  it("slides a bar to its new length when the plan changes it", () => {
    const animate = vi.fn();
    Object.defineProperty(Element.prototype, "animate", { value: animate, configurable: true });
    let width = 64;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const isBar = this.classList.contains("pp-tg-bar");
      return {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        x: 0,
        y: 0,
        width: isBar ? width : 100,
        height: 26,
        toJSON: () => ({}),
      };
    });
    const { rerender } = render(grid([visit("2026-11-11")]));
    expect(animate).not.toHaveBeenCalled();
    width = 160;
    rerender(grid([visit("2026-11-14")]));
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames] = animate.mock.calls[0] as [{ width: string }[]];
    expect(frames.map((frame) => frame.width)).toEqual(["64px", "160px"]);
  });

  it("slides the bars to their new width when the grid goes from 1 week to 2 or 4", () => {
    const animate = vi.fn();
    Object.defineProperty(Element.prototype, "animate", { value: animate, configurable: true });
    let width = 128;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const isBar = this.classList.contains("pp-tg-bar");
      return {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        x: 0,
        y: 0,
        width: isBar ? width : 100,
        height: 26,
        toJSON: () => ({}),
      };
    });
    const { rerender } = render(grid([early], 7));
    width = 64;
    rerender(grid([early], 14));
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames] = animate.mock.calls[0] as [{ width: string }[]];
    expect(frames.map((frame) => frame.width)).toEqual(["128px", "64px"]);
  });

  it("draws nothing extra when the browser cannot say (or reduced motion is on)", () => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query })) as typeof window.matchMedia;
    const { container, rerender } = render(grid([visit("2026-11-11")]));
    rerender(grid([]));
    expect(container.querySelector(".pp-tg-bar")).toBeNull();
  });
});
