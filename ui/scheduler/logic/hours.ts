/**
 * @file hours.ts
 * @description The hour grid of the week and day views: which hours are the working day, the class each slot gets so
 * the stylesheet can shade the rest of the day, and where the grid opens (an hour before work starts). No React.
 */

/** The working day: the first hour it covers and the hour it ends at (7 and 17 are 07:00 to 17:00). */
export interface WorkHours {
  start: number;
  end: number;
}

/** The working day the scheduler highlights unless a page says otherwise. */
export const defaultWorkHours: WorkHours = { start: 7, end: 17 };

/** How the body of a view is laid out: with an hour grid, or (a week with people) as a band for each person. */
export function bodyOf(view: string, people: boolean): { bands: boolean; className: string } {
  const bands = view === "week" && people;
  if (view === "month") return { bands: false, className: "pp-sc-body pp-sc-month" };
  return { bands, className: bands ? "pp-sc-body pp-sc-short pp-sc-bands" : "pp-sc-body pp-sc-hours" };
}

/** The classes of the slot that starts at `slot`: work or off, and the first and last hour of the working day. */
export function slotClass(slot: Date, work: WorkHours): string {
  const hour = slot.getHours();
  const inside = hour >= work.start && hour < work.end;
  return [
    inside ? "pp-sc-work" : "pp-sc-off",
    hour === work.start && "pp-sc-work-first",
    hour === work.end - 1 && "pp-sc-work-last",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The time the hour grid scrolls to when it opens: one hour before work starts, so the working day fills the view. */
export function openAt(work: WorkHours): Date {
  return new Date(1970, 0, 1, Math.max(0, work.start - 1));
}
