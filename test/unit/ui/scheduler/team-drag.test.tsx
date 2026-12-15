import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { entry } from "@ui/scheduler/sample";
import { createDataTransfer, setupTeam as setup, teamCells as cells } from "../../../helpers/teamGrid";

describe("TeamGrid dragging", () => {
  it("drops a bar on another person and day, and on Unassigned to take the person off", () => {
    const props = setup();
    const bar = screen.getByRole("button", { name: /^Visit,/ }).parentElement!;
    fireEvent.dragStart(bar, { dataTransfer: createDataTransfer() });
    fireEvent.dragOver(cells("Ana Reyes")[6]);
    fireEvent.drop(cells("Ana Reyes")[6]);
    expect(props.onMove).toHaveBeenLastCalledWith({
      id: "v",
      start: "2026-11-07",
      end: "2026-11-08",
      resourceId: "ana",
    });
    fireEvent.dragStart(bar, { dataTransfer: createDataTransfer() });
    fireEvent.drop(cells("Unassigned")[8]);
    expect(props.onMove).toHaveBeenLastCalledWith({
      id: "v",
      start: "2026-11-09",
      end: "2026-11-10",
      resourceId: null,
    });
  });

  it("drags the first or the last edge of a bar to change that day, never past the other edge", () => {
    const props = setup();
    const bar = screen.getByRole("button", { name: /^Visit,/ }).parentElement!;
    const edge = (side: "start" | "end") => bar.querySelector<HTMLElement>(`.pp-tg-handle-${side}`)!;
    fireEvent.dragStart(edge("end"), { dataTransfer: createDataTransfer() });
    fireEvent.drop(cells("Ben Okafor")[13]);
    expect(props.onResize).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-10", end: "2026-11-14" });
    fireEvent.dragStart(edge("start"), { dataTransfer: createDataTransfer() });
    fireEvent.drop(cells("Ben Okafor")[7]);
    expect(props.onResize).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-08", end: "2026-11-11" });
    fireEvent.dragStart(edge("start"), { dataTransfer: createDataTransfer() });
    fireEvent.drop(cells("Ben Okafor")[12]);
    expect(props.onResize).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-11", end: "2026-11-11" });
    fireEvent.dragStart(edge("end"), { dataTransfer: createDataTransfer() });
    fireEvent.drop(cells("Ben Okafor")[3]);
    expect(props.onResize).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-10", end: "2026-11-10" });
    expect(props.onMove).not.toHaveBeenCalled();
  });

  it("shows where a dragged edge or bar would land while the pointer moves, and dims the bar being dragged", () => {
    setup();
    const bar = screen.getByRole("button", { name: /^Visit,/ }).parentElement!;
    const ghost = () => document.querySelector<HTMLElement>(".pp-tg-ghost");
    expect(ghost()).toBeNull();
    // Stretching the last day to the 14th: a ghost from the 10th to the 14th, in the bar's own row.
    fireEvent.dragStart(bar.querySelector(".pp-tg-handle-end")!, { dataTransfer: createDataTransfer() });
    fireEvent.dragOver(cells("Ben Okafor")[13]);
    expect(ghost()?.className).toContain("pp-tg-c9");
    expect(ghost()?.className).toContain("pp-tg-s5");
    expect(ghost()?.closest(".pp-tg-row")?.getAttribute("aria-label")).toBe("Ben Okafor");
    expect(bar.className).toContain("pp-tg-dragged");
    // The ghost follows the pointer.
    fireEvent.dragOver(cells("Ben Okafor")[11]);
    expect(ghost()?.className).toContain("pp-tg-s3");
    fireEvent.dragEnd(bar);
    expect(ghost()).toBeNull();
    expect(bar.className).not.toContain("pp-tg-dragged");
    // Moving the whole bar: the ghost keeps its length and is in the row it is over.
    fireEvent.dragStart(bar, { dataTransfer: createDataTransfer() });
    fireEvent.dragOver(cells("Ana Reyes")[6]);
    expect(ghost()?.className).toContain("pp-tg-s2");
    expect(ghost()?.closest(".pp-tg-row")?.getAttribute("aria-label")).toBe("Ana Reyes");
    fireEvent.drop(cells("Ana Reyes")[6]);
    expect(ghost()).toBeNull();
  });

  it("has no edges on a bar that cannot be edited or that is cut at the edge of the days shown", () => {
    setup({
      days: 7,
      from: "2026-11-08",
      events: [
        entry({
          id: "cut",
          title: "Cut",
          start: "2026-11-05",
          end: "2026-11-10",
          resourceIds: ["ben"],
          editable: true,
        }),
        entry({
          id: "ro",
          title: "Fixed",
          start: "2026-11-10",
          end: "2026-11-11",
          resourceIds: ["ben"],
          editable: false,
        }),
      ],
    });
    const edges = (name: RegExp) =>
      [...screen.getByRole("button", { name }).parentElement!.querySelectorAll(".pp-tg-handle")].map((e) =>
        e.className.includes("start") ? "start" : "end",
      );
    expect(edges(/^Cut,/)).toEqual(["end"]);
    expect(edges(/^Fixed,/)).toEqual([]);
  });

  it("sets and cancels the carrying timer across drag start, early drop, and unmount", () => {
    vi.useFakeTimers();
    try {
      setup();
      const root = () => document.querySelector(".pp-tg");
      const bar = () => screen.getByRole("button", { name: /^Visit,/ }).parentElement!;
      // Normal drag: carrying activates once the queued timer runs, then clears on drop.
      fireEvent.dragStart(bar(), { dataTransfer: createDataTransfer() });
      expect(root()?.classList.contains("pp-tg-carrying")).toBe(false);
      act(() => {
        vi.runAllTimers();
      });
      expect(root()?.classList.contains("pp-tg-carrying")).toBe(true);
      fireEvent.drop(cells("Ana Reyes")[6]);
      expect(root()?.classList.contains("pp-tg-carrying")).toBe(false);
      // Immediate drop before the timer runs cancels the timer so carrying stays off.
      fireEvent.dragStart(bar(), { dataTransfer: createDataTransfer() });
      fireEvent.drop(cells("Ben Okafor")[10]);
      act(() => {
        vi.runAllTimers();
      });
      expect(root()?.classList.contains("pp-tg-carrying")).toBe(false);
      // Unmounting with a pending timer cancels it cleanly.
      fireEvent.dragStart(bar(), { dataTransfer: createDataTransfer() });
      cleanup();
      act(() => {
        vi.runAllTimers();
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
