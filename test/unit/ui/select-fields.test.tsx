import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CheckboxListField, SelectField, checkboxes, choice } from "@ui";

const noop = () => {};

describe("SelectField", () => {
  const spec = choice({
    id: "kind",
    label: "Kind",
    table: "t",
    column: "c",
    placeholder: "Pick one",
    extraOptions: [{ value: "na", label: "Not applicable" }],
  });
  const options = [
    { value: "1", label: "One" },
    { value: "2", label: "Two" },
  ];

  it("is disabled and says Loading... until the options arrive", () => {
    render(<SelectField spec={spec} options={undefined} value="" onChange={noop} />);
    expect(screen.getByRole("combobox", { name: "Kind" })).toBeDisabled();
    expect(screen.getByRole("combobox")).toHaveDisplayValue("Loading...");
  });

  it("offers the placeholder, the options and the extra options", () => {
    render(<SelectField spec={spec} options={options} value="2" onChange={noop} />);
    expect(Array.from(screen.getByRole("combobox").querySelectorAll("option"), (o) => o.text)).toEqual([
      "Pick one",
      "One",
      "Two",
      "Not applicable",
    ]);
    expect(screen.getByRole("combobox")).toHaveValue("2");
  });

  it("reports the chosen value", async () => {
    const onChange = vi.fn();
    render(<SelectField spec={spec} options={options} value="" onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole("combobox"), "One");
    expect(onChange).toHaveBeenCalledWith("1");
  });
});

describe("CheckboxListField", () => {
  const spec = checkboxes({ id: "modes", label: "Mode", table: "t", required: true, hint: "Select all that apply." });
  const options = [
    { value: "A", label: "Air" },
    { value: "B", label: "Bus" },
  ];

  it("shows Loading... then one checkbox per option", () => {
    const { rerender } = render(<CheckboxListField spec={spec} options={undefined} value={[]} onChange={noop} />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    rerender(<CheckboxListField spec={spec} options={options} value={["a"]} onChange={noop} />);
    expect(screen.getByRole("group", { name: "Mode" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Air" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Bus" })).not.toBeChecked();
  });

  it("says when there are no options", () => {
    render(<CheckboxListField spec={spec} options={[]} value={[]} onChange={noop} />);
    expect(screen.getByText("No options found.")).toBeInTheDocument();
  });

  it("adds and removes the ticked ids", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<CheckboxListField spec={spec} options={options} value={[]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Bus" }));
    expect(onChange).toHaveBeenLastCalledWith(["B"]);
    rerender(<CheckboxListField spec={spec} options={options} value={["A", "B"]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Air" }));
    expect(onChange).toHaveBeenLastCalledWith(["B"]);
  });

  it("shows its error under the group", () => {
    render(<CheckboxListField spec={spec} options={options} value={[]} error="Pick one." onChange={noop} />);
    expect(screen.getByRole("group", { name: "Mode" })).toHaveAccessibleDescription("Select all that apply. Pick one.");
    expect(document.getElementById("modes-error")).toHaveTextContent("Pick one.");
  });
});
