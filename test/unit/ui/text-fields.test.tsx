import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateField, NumberField, TextField, date, number, text } from "@ui";

const noop = () => {};

describe("TextField", () => {
  const spec = text({ id: "subject", label: "Subject", required: true, hint: "Keep it short", maxLength: 20 });

  it("is a labelled, required input with its hint", () => {
    render(<TextField spec={spec} value="" onChange={noop} />);
    const input = screen.getByRole("textbox", { name: "Subject" });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("maxlength", "20");
    expect(input).toHaveAccessibleDescription("Keep it short");
    expect(document.querySelector(".pp-required")).toHaveAttribute("aria-hidden", "true");
  });

  it("reports what the user types", async () => {
    const onChange = vi.fn();
    render(<TextField spec={spec} value="" onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "a");
    expect(onChange).toHaveBeenCalledWith("a");
  });

  it("describes and marks the input invalid when there is an error", () => {
    render(<TextField spec={spec} value="" error="Enter subject." onChange={noop} />);
    const input = screen.getByRole("textbox", { name: "Subject" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Keep it short Enter subject.");
    expect(document.getElementById("subject-error")).toBeVisible();
  });

  it("hides the error message when there is none", () => {
    render(<TextField spec={spec} value="" onChange={noop} />);
    expect(document.getElementById("subject-error")).not.toBeVisible();
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
  });

  it("is a text area with rows", () => {
    render(<TextField spec={text({ id: "notes", label: "Notes", rows: 4 })} value="x" onChange={noop} />);
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA");
  });

  it("can be read-only", () => {
    render(<TextField spec={text({ id: "id", label: "Id", readOnly: true })} value="1" onChange={noop} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
  });
});

describe("NumberField and DateField", () => {
  it("limits what the browser accepts", () => {
    render(<NumberField spec={number({ id: "cost", label: "Cost", min: 0, step: 0.01 })} value="" onChange={noop} />);
    expect(screen.getByRole("spinbutton", { name: "Cost" })).toHaveAttribute("min", "0");
    expect(screen.getByRole("spinbutton")).toHaveAttribute("step", "0.01");
  });

  it("holds the date as text", async () => {
    const onChange = vi.fn();
    render(<DateField spec={date({ id: "due", label: "Due" })} value="" onChange={onChange} />);
    const input = screen.getByLabelText("Due");
    expect(input).toHaveAttribute("type", "date");
    await userEvent.type(input, "2026-11-02");
    expect(onChange).toHaveBeenLastCalledWith("2026-11-02");
  });
});
