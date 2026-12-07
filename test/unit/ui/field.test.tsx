import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Field, FormContext, type FormContextValue, text } from "@ui";

const noop = () => {};

describe("Field (from the form context)", () => {
  const specs = { name: text({ id: "name", label: "Name" }), extra: text({ id: "extra", label: "Extra" }) };
  const form = (over: Partial<FormContextValue> = {}): FormContextValue => ({
    specs,
    values: { name: "Dana", extra: "" },
    errors: {},
    options: {},
    locked: {},
    isVisible: (name) => name !== "extra",
    change: noop,
    ...over,
  });

  it("draws the field with its value", () => {
    render(
      <FormContext.Provider value={form()}>
        <Field name="name" />
      </FormContext.Provider>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Dana");
  });

  it("draws nothing for a hidden field", () => {
    render(
      <FormContext.Provider value={form()}>
        <Field name="extra" />
      </FormContext.Provider>,
    );
    expect(document.getElementById("extra")).toBeNull();
  });

  it("locks a field the form says is locked, and passes changes to the form", async () => {
    const change = vi.fn();
    const { rerender } = render(
      <FormContext.Provider value={form({ change })}>
        <Field name="name" />
      </FormContext.Provider>,
    );
    await userEvent.type(screen.getByRole("textbox"), "!");
    expect(change).toHaveBeenCalledWith("name", "Dana!");
    rerender(
      <FormContext.Provider value={form({ locked: { name: true } })}>
        <Field name="name" />
      </FormContext.Provider>,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
  });

  it("names the field that does not exist", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <FormContext.Provider value={form()}>
          <Field name="nope" />
        </FormContext.Provider>,
      ),
    ).toThrow('The form has no field "nope".');
  });

  it("must be inside a form", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Field name="name" />)).toThrow("A <Field> must be inside a <FormContext.Provider>.");
  });
});
