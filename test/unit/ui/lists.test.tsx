import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge, DescriptionList, ItemList, type ListItem } from "@ui";

const items: ListItem[] = [
  { id: "a", primary: "Alpha", secondary: "first", badge: <Badge tone="success">Open</Badge> },
  { id: "b", primary: "Beta" },
  { id: "c", primary: "Gamma" },
];

describe("DescriptionList", () => {
  it("shows labels and values, a dash for an empty value", () => {
    render(
      <DescriptionList
        columns={2}
        items={[
          { label: "Owner", value: "Ada" },
          { label: "Phone", value: "" },
        ]}
      />,
    );
    expect(screen.getByText("Owner").nextElementSibling).toHaveTextContent("Ada");
    expect(screen.getByText("Phone").nextElementSibling).toHaveTextContent("-");
  });
});

describe("ItemList", () => {
  it("is a plain list when nothing can be selected or opened", () => {
    render(<ItemList label="Tasks" items={items} />);
    expect(screen.getByRole("list", { name: "Tasks" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("shows a spinner while loading and a text when empty", () => {
    const { rerender } = render(<ItemList label="Tasks" items={[]} loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    rerender(<ItemList label="Tasks" items={[]} emptyText="No tasks." />);
    expect(screen.getByText("No tasks.")).toBeInTheDocument();
  });

  it("selects one item at a time with a click or Space, and moves with the arrow keys", async () => {
    const onSelect = vi.fn();
    render(<ItemList label="Tasks" items={items} selection="single" selected={["a"]} onSelect={onSelect} />);
    expect(screen.getByRole("option", { name: /Alpha/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("option", { name: /Beta/ }));
    expect(onSelect).toHaveBeenLastCalledWith(["b"]);
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /Gamma/ })).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(onSelect).toHaveBeenLastCalledWith(["c"]);
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("option", { name: /Alpha/ })).toHaveFocus();
    await userEvent.keyboard("{End}{ArrowUp}");
    expect(screen.getByRole("option", { name: /Beta/ })).toHaveFocus();
  });

  it("toggles items in a multiple selection and opens with Enter or a double click", async () => {
    const onSelect = vi.fn();
    const onOpen = vi.fn();
    render(
      <ItemList
        label="Tasks"
        items={items}
        selection="multiple"
        selected={["a"]}
        onSelect={onSelect}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(screen.getByRole("option", { name: /Beta/ }));
    expect(onSelect).toHaveBeenLastCalledWith(["a", "b"]);
    await userEvent.click(screen.getByRole("option", { name: /Alpha/ }));
    expect(onSelect).toHaveBeenLastCalledWith([]);
    await userEvent.keyboard("{Enter}");
    expect(onOpen).toHaveBeenLastCalledWith("a");
    await userEvent.dblClick(screen.getByRole("option", { name: /Gamma/ }));
    expect(onOpen).toHaveBeenLastCalledWith("c");
  });

  it("can be opened without a selection", async () => {
    const onOpen = vi.fn();
    render(<ItemList label="Tasks" items={items} onOpen={onOpen} />);
    expect(screen.getByRole("option", { name: /Alpha/ })).not.toHaveAttribute("aria-selected");
    await userEvent.click(screen.getByRole("option", { name: /Alpha/ }));
    await userEvent.keyboard("{Enter}");
    expect(onOpen).toHaveBeenCalledWith("a");
  });
});
