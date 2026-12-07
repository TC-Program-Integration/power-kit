import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { setupTeam as setup, teamCells as cells } from "../../../helpers/teamGrid";

describe("TeamGrid", () => {
  it("has a row for each person, the entries nobody has and the entries of everyone, with a column for each day", () => {
    setup();
    for (const name of ["Ana Reyes", "Ben Okafor", "Chloe Martin", "Unassigned", "Everyone"]) {
      expect(screen.getByRole("group", { name })).toBeTruthy();
    }
    expect(cells("Ben Okafor")).toHaveLength(14);
    expect(
      within(screen.getByRole("group", { name: "Ben Okafor" })).getByRole("button", { name: /^Visit,/ }),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("group", { name: "Everyone" })).getByRole("button", { name: /^Holiday,/ }),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("group", { name: "Unassigned" })).getByRole("button", { name: /^Nobody's,/ }),
    ).toBeTruthy();
    expect(screen.getByText("Wed 4")).toBeTruthy();
  });

  it("draws the travel band as its own bar", () => {
    setup();
    expect(screen.getByRole("img", { name: "Travel: Visit" })).toBeTruthy();
  });

  it("selects an entry, and moves it with the arrow keys", async () => {
    const user = userEvent.setup();
    const props = setup();
    const bar = screen.getByRole("button", { name: /^Visit,/ });
    await user.click(bar);
    expect(props.onSelect).toHaveBeenCalledWith("v");
    await user.keyboard("{ArrowRight}");
    expect(props.onMove).toHaveBeenCalledWith({ id: "v", start: "2026-11-11", end: "2026-11-12" });
    await user.keyboard("{ArrowDown}");
    expect(props.onMove).toHaveBeenLastCalledWith({
      id: "v",
      start: "2026-11-10",
      end: "2026-11-11",
      resourceId: "chloe",
    });
  });

  it("picks a day of a row, and drops an item from outside on a person and day", () => {
    const props = setup({ outsideItem: { title: "TC-9", days: 2 } });
    fireEvent.click(cells("Chloe Martin")[3]);
    expect(props.onCreateRange).toHaveBeenCalledWith({ start: "2026-11-04", end: "2026-11-04", resourceId: "chloe" });
    fireEvent.dragOver(cells("Ben Okafor")[5]);
    fireEvent.drop(cells("Ben Okafor")[5]);
    expect(props.onDropFromOutside).toHaveBeenCalledWith({ start: "2026-11-06", end: "2026-11-07", resourceId: "ben" });
  });

  it("goes by the length of the range with Previous and Next, to today, and changes the weeks shown", async () => {
    const user = userEvent.setup();
    const props = setup();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith("2026-11-15");
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith("2026-10-18");
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(props.onNavigate).toHaveBeenLastCalledWith("2026-11-04");
    await user.selectOptions(screen.getByLabelText("Weeks shown"), "4 weeks");
    expect(props.onWeeks).toHaveBeenCalledWith(4);
    expect(screen.getByRole("heading", { name: /Nov 1.*14, 2026/ })).toBeTruthy();
  });
});
