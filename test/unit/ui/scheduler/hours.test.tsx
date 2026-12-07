import { render } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { defaultWorkHours, openAt, slotClass } from "@ui/scheduler/logic/hours";
import { entry, sampleResources, sampleToday } from "@ui/scheduler/sample";
import { SchedulerCalendar } from "@ui/scheduler/SchedulerCalendar";
import type { SchedulerView } from "@ui/scheduler/types";

vi.setConfig({ testTimeout: 20_000 });

beforeAll(() => {
  Object.defineProperty(document, "elementFromPoint", { value: () => null, configurable: true });
});
afterAll(() => {
  Reflect.deleteProperty(document, "elementFromPoint");
});

/** The calendar on Thursday 5 Nov 2026 in a view, with or without a band for each person. */
function draw(view: SchedulerView, split = false) {
  return render(
    <SchedulerCalendar
      events={[entry({ id: "v", title: "Visit", start: "2026-11-05", end: "2026-11-05", resourceIds: ["ben"] })]}
      resources={sampleResources}
      splitByPerson={split}
      view={view}
      date="2026-11-05"
      today={sampleToday}
      onNavigate={() => undefined}
      onViewChange={() => undefined}
    />,
  );
}

describe("work hours", () => {
  const hour = (h: number) => new Date(2026, 10, 5, h);

  it("marks 7 to 17 as work, the rest as off, and the first and last working hour", () => {
    expect(defaultWorkHours).toEqual({ start: 7, end: 17 });
    expect(slotClass(hour(6), defaultWorkHours)).toBe("pp-sc-off");
    expect(slotClass(hour(7), defaultWorkHours)).toBe("pp-sc-work pp-sc-work-first");
    expect(slotClass(hour(12), defaultWorkHours)).toBe("pp-sc-work");
    expect(slotClass(hour(16), defaultWorkHours)).toBe("pp-sc-work pp-sc-work-last");
    expect(slotClass(hour(17), defaultWorkHours)).toBe("pp-sc-off");
    expect(slotClass(hour(23), defaultWorkHours)).toBe("pp-sc-off");
  });

  it("opens the grid an hour before work starts, never before midnight", () => {
    expect(openAt(defaultWorkHours).getHours()).toBe(6);
    expect(openAt({ start: 0, end: 8 }).getHours()).toBe(0);
  });
});

describe("the hour grid", () => {
  it("shows all 24 hours of each day of the week, 10 of them highlighted as working hours", () => {
    const { container } = draw("week");
    expect(container.querySelector(".pp-sc-body")?.className).toContain("pp-sc-hours");
    const columns = container.querySelectorAll(".rbc-day-slot");
    expect(columns).toHaveLength(7);
    const first = columns[0];
    expect(first.querySelectorAll(".rbc-time-slot")).toHaveLength(24);
    expect(first.querySelectorAll(".pp-sc-work")).toHaveLength(10);
    expect(first.querySelectorAll(".pp-sc-off")).toHaveLength(14);
    expect(container.textContent).toContain("Working hours, 7:00 to 17:00, are highlighted.");
  });

  it("shows the hours of a day, with a column for each person when people are shown separately", () => {
    const { container } = draw("day", true);
    expect(container.querySelector(".pp-sc-body")?.className).toContain("pp-sc-hours");
    expect(container.querySelectorAll(".rbc-day-slot")).toHaveLength(sampleResources.length);
  });

  it("has no hour grid in the month, nor in a week with a band for each person", () => {
    const month = draw("month");
    expect(month.container.querySelector(".rbc-time-slot")).toBeNull();
    expect(month.container.textContent).not.toContain("Working hours");
    month.unmount();
    const bands = draw("week", true);
    expect(bands.container.querySelector(".pp-sc-body")?.className).toContain("pp-sc-bands");
    expect(bands.container.textContent).not.toContain("Working hours");
  });
});
