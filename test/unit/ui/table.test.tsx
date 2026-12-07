import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DataTable, Pagination, type Column } from "@ui";

interface Task {
  id: string;
  name: string;
  cost: number | null;
}
const tasks: Task[] = [
  { id: "1", name: "Bravo", cost: 5 },
  { id: "2", name: "Alpha", cost: 9 },
  { id: "3", name: "Charlie", cost: null },
];
const columns: Column<Task>[] = [
  { key: "name", header: "Name", sortValue: (t) => t.name },
  {
    key: "cost",
    header: "Cost",
    align: "right",
    sortValue: (t) => t.cost,
    render: (t) => (t.cost === null ? "n/a" : `$${String(t.cost)}`),
  },
  { key: "id", header: "Id" },
];
const names = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((r) => r.textContent.slice(0, 5));

describe("DataTable", () => {
  it("draws a captioned table and sorts by a header, then reverses", async () => {
    render(<DataTable caption="Tasks" columns={columns} rows={tasks} rowKey={(t) => t.id} />);
    expect(screen.getByRole("table", { name: "Tasks" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Id" })).not.toHaveAttribute("aria-sort");
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "none");
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(names()).toEqual(["Alpha", "Bravo", "Charl"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(names()).toEqual(["Charl", "Bravo", "Alpha"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(screen.getByRole("button", { name: "Cost" }));
    expect(names()).toEqual(["Bravo", "Alpha", "Charl"]);
    expect(screen.getByText("n/a")).toBeInTheDocument();
  });

  it("shows the empty text", () => {
    render(<DataTable caption="Tasks" columns={columns} rows={[]} rowKey={(t) => t.id} emptyText="No tasks." />);
    expect(screen.getByText("No tasks.")).toHaveAttribute("colspan", "3");
  });

  it("selects rows and all rows", async () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <DataTable
        caption="Tasks"
        columns={columns}
        rows={tasks}
        rowKey={(t) => t.id}
        selectable
        selected={["1"]}
        onSelect={onSelect}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select 2" }));
    expect(onSelect).toHaveBeenLastCalledWith(["1", "2"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select 1" }));
    expect(onSelect).toHaveBeenLastCalledWith([]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onSelect).toHaveBeenLastCalledWith(["1", "2", "3"]);
    rerender(
      <DataTable
        caption="Tasks"
        columns={columns}
        rows={tasks}
        rowKey={(t) => t.id}
        selectable
        selected={["1", "2", "3"]}
        onSelect={onSelect}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(onSelect).toHaveBeenLastCalledWith([]);
  });
});

describe("Pagination", () => {
  it("shows the range and moves between pages", async () => {
    function Pages() {
      const [page, setPage] = useState(1);
      return <Pagination total={25} pageSize={10} page={page} onPage={setPage} />;
    }
    render(<Pages />);
    expect(screen.getByText(/1-10 of 25/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/21-25 of 25 \(page 3 of 3\)/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText(/11-20 of 25/)).toBeInTheDocument();
  });

  it("handles an empty list", () => {
    render(<Pagination total={0} pageSize={10} page={1} onPage={vi.fn()} />);
    expect(screen.getByText(/0 of 0/)).toBeInTheDocument();
  });
});
