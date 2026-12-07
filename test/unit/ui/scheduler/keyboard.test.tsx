import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { keyChange } from "@ui/scheduler/logic/keyMove";
import { entry, sampleResources, sampleToday } from "@ui/scheduler/sample";
import { SchedulerCalendar } from "@ui/scheduler/SchedulerCalendar";

vi.setConfig({ testTimeout: 20_000 });

// jsdom has no layout and no elementFromPoint, which the library asks on every mouse press
beforeAll(() => {
  Object.defineProperty(document, "elementFromPoint", { value: () => null, configurable: true });
});
afterAll(() => {
  Reflect.deleteProperty(document, "elementFromPoint");
});

const visit = entry({
  id: "v",
  title: "Visit",
  start: "2026-11-10",
  end: "2026-11-11",
  resourceIds: ["ben"],
  editable: true,
});

describe("keyChange", () => {
  it("moves by a day with Left and Right", () => {
    expect(keyChange("ArrowRight", false, visit, [])).toEqual({
      kind: "move",
      change: { id: "v", start: "2026-11-11", end: "2026-11-12" },
    });
    expect(keyChange("ArrowLeft", false, visit, [])?.change).toMatchObject({ start: "2026-11-09", end: "2026-11-10" });
  });

  it("changes the last day with Shift, never before the first", () => {
    expect(keyChange("ArrowRight", true, visit, [])).toEqual({
      kind: "resize",
      change: { id: "v", start: "2026-11-10", end: "2026-11-12" },
    });
    const oneDay = { ...visit, end: "2026-11-10" };
    expect(keyChange("ArrowLeft", true, oneDay, [])).toBeNull();
  });

  it("gives the entry to the previous or next person with Up and Down, and stops at the ends", () => {
    expect(keyChange("ArrowDown", false, visit, sampleResources)?.change.resourceId).toBe("chloe");
    expect(keyChange("ArrowUp", false, visit, sampleResources)?.change.resourceId).toBe("ana");
    expect(keyChange("ArrowUp", false, { ...visit, resourceIds: ["ana"] }, sampleResources)).toBeNull();
    expect(keyChange("ArrowDown", false, { ...visit, resourceIds: ["chloe"] }, sampleResources)).toBeNull();
    expect(keyChange("ArrowDown", false, { ...visit, resourceIds: [] }, sampleResources)?.change.resourceId).toBe(
      "ana",
    );
  });

  it("does nothing for other keys, or for Up and Down when no people are shown", () => {
    expect(keyChange("Enter", false, visit, sampleResources)).toBeNull();
    expect(keyChange("ArrowDown", false, visit, [])).toBeNull();
  });
});

describe("keys on a bar", () => {
  function setup(editable = true) {
    const onMove = vi.fn();
    const onResize = vi.fn();
    render(
      <SchedulerCalendar
        events={[{ ...visit, editable }]}
        resources={sampleResources}
        splitByPerson
        view="week"
        date="2026-11-10"
        today={sampleToday}
        onNavigate={vi.fn()}
        onViewChange={vi.fn()}
        onMove={onMove}
        onResize={onResize}
      />,
    );
    return { onMove, onResize };
  }

  it("moves, resizes and gives the entry to another person from the keyboard", async () => {
    const user = userEvent.setup();
    const { onMove, onResize } = setup();
    const bar = await screen.findByRole("button", { name: /^Visit, Booking/ });
    bar.focus();
    await user.keyboard("{ArrowRight}");
    expect(onMove).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-11", end: "2026-11-12" });
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onResize).toHaveBeenCalledWith({ id: "v", start: "2026-11-10", end: "2026-11-12" });
    await user.keyboard("{ArrowDown}");
    expect(onMove).toHaveBeenLastCalledWith({ id: "v", start: "2026-11-10", end: "2026-11-11", resourceId: "chloe" });
  });

  it("does nothing on an entry that cannot be changed, and says what the keys do", async () => {
    const user = userEvent.setup();
    const { onMove } = setup(false);
    const bar = await screen.findByRole("button", { name: /^Visit, Booking/ });
    bar.focus();
    await user.keyboard("{ArrowRight}");
    expect(onMove).not.toHaveBeenCalled();
    expect(screen.getByText(/Left and Right move it by a day/)).toBeTruthy();
  });
});
