import { describe, expect, it } from "vitest";
import { countBy, pageWindow, paginate, sortRows, sumBy } from "@ui";

const rows = [
  { name: "b", team: "Red", cost: 5 },
  { name: "a", team: "Blue", cost: 10 },
  { name: "c", team: "Red", cost: 7 },
  { name: "d", team: "", cost: 1 },
];

describe("countBy and sumBy", () => {
  it("count rows per value in order of first appearance, grouping blanks as (none)", () => {
    expect(countBy(rows, "team")).toEqual({ labels: ["Red", "Blue", "(none)"], data: [2, 1, 1] });
  });

  it("sum an amount per value", () => {
    expect(sumBy(rows, "team", (r) => r.cost)).toEqual({ labels: ["Red", "Blue", "(none)"], data: [12, 10, 1] });
  });
});

describe("sortRows", () => {
  it("sorts numbers and text, both ways, without changing the input", () => {
    expect(sortRows(rows, (r) => r.cost, "desc").map((r) => r.name)).toEqual(["a", "c", "b", "d"]);
    expect(sortRows(rows, (r) => r.name, "asc").map((r) => r.name)).toEqual(["a", "b", "c", "d"]);
    expect(rows[0].name).toBe("b");
  });

  it("keeps empty values last in both directions and equal rows in order", () => {
    const blank = (r: (typeof rows)[number]) => r.team;
    expect(sortRows(rows, blank, "asc").map((r) => r.name)).toEqual(["a", "b", "c", "d"]);
    expect(sortRows(rows, blank, "desc").map((r) => r.name)).toEqual(["b", "c", "a", "d"]);
  });

  it("sorts numbers inside text naturally", () => {
    const items = ["item 10", "item 2"];
    expect(sortRows(items, (s) => s, "asc")).toEqual(["item 2", "item 10"]);
  });
});

describe("pageWindow and paginate", () => {
  it("computes the window and clamps the page", () => {
    expect(pageWindow(25, 10, 3)).toEqual({ page: 3, pageCount: 3, start: 20, end: 25 });
    expect(pageWindow(25, 10, 9).page).toBe(3);
    expect(pageWindow(25, 10, 0).page).toBe(1);
    expect(pageWindow(0, 10, 1)).toEqual({ page: 1, pageCount: 1, start: 0, end: 0 });
    expect(pageWindow(5, 0, 1).pageCount).toBe(5);
  });

  it("returns the items of one page", () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 3)).toEqual([5]);
  });
});
