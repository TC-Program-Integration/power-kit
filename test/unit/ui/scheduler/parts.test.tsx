import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { BacklogList } from "@ui/scheduler/BacklogList";
import { Legend } from "@ui/scheduler/Legend";
import { resourceIdAt } from "@ui/scheduler/logic/dropTarget";
import { ResourceHeader } from "@ui/scheduler/ResourceHeader";
import { sampleBacklog, sampleLegend } from "@ui/scheduler/sample";
import { Toolbar } from "@ui/scheduler/Toolbar";
import { useRemountAfterDrag } from "@ui/scheduler/useRemountAfterDrag";

// A calendar in jsdom is slow, and more so while the whole suite runs.
vi.setConfig({ testTimeout: 20_000 });
describe("the other parts", () => {
  it("renders the toolbar's buttons and calls back", async () => {
    const handlers = { onPrevious: vi.fn(), onNext: vi.fn(), onToday: vi.fn(), onViewChange: vi.fn() };
    render(<Toolbar label="November 2026" view="week" {...handlers} />);
    expect(screen.getByRole("tab", { name: "Week" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(handlers.onNext).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("tab", { name: "Month" }));
    expect(handlers.onViewChange).toHaveBeenCalledWith("month");
  });

  it("renders the legend with samples and words", () => {
    render(<Legend items={sampleLegend} />);
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(within(legend).getByText("Ana Reyes")).toBeInTheDocument();
    expect(within(legend).getByText(/Pending change/)).toBeInTheDocument();
    expect(within(legend).getByText(/Travel days/)).toBeInTheDocument();
  });

  it("renders the backlog and reports the drag", () => {
    const onDragStart = vi.fn();
    const onDragEnd = vi.fn();
    render(<BacklogList label="Backlog" items={sampleBacklog} onDragStart={onDragStart} onDragEnd={onDragEnd} />);
    const item = screen.getByText("TC-8801 Ottawa (3 d)");
    const dataTransfer = { setData: vi.fn() };
    fireEvent.dragStart(item, { dataTransfer });
    expect(onDragStart).toHaveBeenCalledWith(sampleBacklog[0]);
    expect(dataTransfer.setData).toHaveBeenCalledWith("text/plain", "TC-8801 Ottawa");
    fireEvent.dragEnd(item);
    expect(onDragEnd).toHaveBeenCalled();
  });

  it("tags the person header with the id and finds it for a drop", () => {
    render(
      <div className="rbc-time-header-content">
        <ResourceHeader label="Ben" resource={{ id: "ben", title: "Ben" }} index={0} />
        <div data-testid="cell" />
      </div>,
    );
    expect(resourceIdAt(screen.getByTestId("cell"))).toBe("ben");
    expect(resourceIdAt(document.body)).toBeUndefined();
    expect(resourceIdAt(null)).toBeUndefined();
  });

  it("changes its remount key when the dragged item goes away", () => {
    function Probe() {
      const [item, setItem] = useState<object | null>(null);
      const key = useRemountAfterDrag(item);
      return (
        <>
          <output>{key}</output>
          <button
            type="button"
            onClick={() => {
              setItem({});
            }}
          >
            start
          </button>
          <button
            type="button"
            onClick={() => {
              setItem(null);
            }}
          >
            end
          </button>
        </>
      );
    }
    render(<Probe />);
    expect(screen.getByRole("status")).toHaveTextContent("0");
    act(() => {
      screen.getByText("start").click();
    });
    expect(screen.getByRole("status")).toHaveTextContent("0");
    act(() => {
      screen.getByText("end").click();
    });
    expect(screen.getByRole("status")).toHaveTextContent("1");
  });
});
