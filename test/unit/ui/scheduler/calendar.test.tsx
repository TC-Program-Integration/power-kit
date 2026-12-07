import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { resourceIdAt } from "@ui/scheduler/logic/dropTarget";
import { sampleResources, sampleToday } from "@ui/scheduler/sample";
import { sampleEvents } from "@ui/scheduler/sampleEvents";
import { SchedulerCalendar } from "@ui/scheduler/SchedulerCalendar";
import { entry } from "@ui/scheduler/sample";
import type { SchedulerCalendarProps } from "@ui/scheduler/types";

// A calendar in jsdom is slow, and more so while the whole suite runs.
vi.setConfig({ testTimeout: 20_000 });

// jsdom has no layout and no elementFromPoint, which the library asks on every mouse press
beforeAll(() => {
  Object.defineProperty(document, "elementFromPoint", { value: () => null, configurable: true });
});
afterAll(() => {
  Reflect.deleteProperty(document, "elementFromPoint");
});

/** The calendar on November 2026 with spies for every callback. */
function setup(overrides: Partial<SchedulerCalendarProps> = {}) {
  const props: SchedulerCalendarProps = {
    events: sampleEvents,
    resources: sampleResources,
    view: "month",
    date: sampleToday,
    today: sampleToday,
    onNavigate: vi.fn(),
    onViewChange: vi.fn(),
    onSelect: vi.fn(),
    ...overrides,
  };
  render(<SchedulerCalendar {...props} />);
  return props;
}

describe("SchedulerCalendar month view", () => {
  it("shows the month, the entries, a travel band, the pending draft and the holiday", () => {
    setup();
    expect(screen.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^TC-1042 Montreal, Booking, Planned, Nov 2/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Remembrance Day, Holiday/ })).toBeInTheDocument();
    expect(screen.getAllByText("Travel").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mon").length + screen.getAllByText("Sun").length).toBeGreaterThan(0);
  });

  it("draws a pending entry with the dashed class and the word Pending, never colour alone", () => {
    setup();
    const pending = screen.getByRole("button", { name: /TC-1877 Vancouver.*Pending/ });
    expect(pending.closest(".rbc-event")).toHaveClass("pp-sc-pending");
    expect(within(pending).getByText("Pending")).toBeInTheDocument();
    const plain = screen.getByRole("button", { name: /^TC-1042 Montreal/ });
    expect(plain.closest(".rbc-event")).not.toHaveClass("pp-sc-pending");
  });

  it("marks flagged entries and names the flags for a screen reader", () => {
    setup();
    const flagged = screen.getByRole("button", { name: /TC-1042 re-check.*Flags: Overlap/ });
    expect(flagged.closest(".rbc-event")).toHaveClass("pp-sc-flagged");
    expect(flagged.querySelector(".pp-sc-flag")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws travel as lighter ends of the same bar as the visit, with the word Travel", () => {
    setup();
    const visit = screen.getByRole("button", { name: /^TC-1042 Montreal, Booking, Planned, Nov 2/ });
    const bar = visit.closest(".rbc-event");
    expect(bar).toHaveClass("pp-sc-has-travel");
    expect(bar?.querySelector(".pp-sc-seg-travel")).toHaveTextContent("Travel");
  });

  it("has no way to expand the month: no Expand or Collapse button, and no expanded class", () => {
    setup();
    expect(screen.queryByRole("button", { name: /Expand|Collapse/, hidden: true })).toBeNull();
    expect(document.querySelector(".pp-sc-expanded, .pp-sc-expand-bar")).toBeNull();
  });

  it("selects an entry with a click and with the keyboard", async () => {
    const props = setup();
    await userEvent.click(screen.getByRole("button", { name: /^TC-3301 Halifax/ }));
    expect(props.onSelect).toHaveBeenCalledWith("e3");
    screen.getByRole("button", { name: /^TC-5120 Toronto/ }).focus();
    await userEvent.keyboard("{Enter}");
    expect(props.onSelect).toHaveBeenLastCalledWith("e9");
  });

  it("rings the selected entry", () => {
    setup({ selectedId: "e3" });
    expect(screen.getByRole("button", { name: /^TC-3301 Halifax/ }).closest(".rbc-event")).toHaveClass("rbc-selected");
  });

  it("navigates with Previous, Next and Today, and switches the view", async () => {
    const props = setup({ date: "2026-11-19" });
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith("2026-12-19");
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith("2026-10-19");
    await userEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith(sampleToday);
    await userEvent.click(screen.getByRole("tab", { name: "Week" }));
    expect(props.onViewChange).toHaveBeenLastCalledWith("week");
    await userEvent.click(screen.getByRole("tab", { name: "Day" }));
    expect(props.onViewChange).toHaveBeenLastCalledWith("day");
  });

  it("leaves unmovable entries (the holiday) out of dragging", () => {
    setup();
    const holiday = screen.getByRole("button", { name: /^Remembrance Day/ }).closest(".rbc-event");
    expect(holiday?.querySelector(".rbc-addons-dnd-resize-ew-anchor")).toBeNull();
    const movable = screen.getByRole("button", { name: /^TC-3301 Halifax/ }).closest(".rbc-event");
    expect(movable?.querySelector(".rbc-addons-dnd-resize-ew-anchor")).not.toBeNull();
  });
});

describe("SchedulerCalendar week and day views with people", () => {
  it("draws one block per person with multi-day entries, the holiday in every block, and no unassigned entry", () => {
    const events = [
      ...sampleEvents,
      entry({ id: "u1", title: "Nobody's visit", start: "2026-11-09", end: "2026-11-10" }),
    ];
    setup({ events, view: "week", date: "2026-11-09", splitByPerson: true });
    expect(screen.getByText("Ana Reyes")).toHaveAttribute("data-resource-id", "ana");
    expect(screen.getByText("Chloe Martin")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Remembrance Day/ })).toHaveLength(3);
    const halifax = screen.getByRole("button", { name: /^TC-3301 Halifax, Booking, Planned, Nov 9/ });
    expect(halifax.closest(".rbc-time-header-content")).toHaveTextContent("Chloe Martin");
    expect(screen.queryByRole("button", { name: /Nobody's visit/ })).toBeNull();
  });

  it("draws the day view and reads the person from a drop target", () => {
    setup({ view: "day", date: "2026-11-03", splitByPerson: true });
    expect(screen.getByRole("heading", { name: /Tuesday/ })).toBeInTheDocument();
    const header = screen.getByText("Ben Okafor");
    const cell = header.closest(".rbc-time-header-content")?.querySelector(".rbc-allday-cell");
    expect(resourceIdAt(cell ?? null)).toBe("ben");
  });
});
