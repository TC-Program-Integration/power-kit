import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Field, FormContext, type FormContextValue, Section, TestDataBox, lookup, number, text, yesNo } from "@ui";
import { installMockDataverse } from "../../helpers/mockDataverse";

const form = (change = vi.fn(), over: Partial<FormContextValue> = {}): FormContextValue => ({
  specs: { cost: number({ id: "cost", label: "Cost" }), note: text({ id: "note", label: "Note" }) },
  values: { cost: "", note: "" },
  errors: {},
  options: {},
  locked: {},
  isVisible: () => true,
  change,
  ...over,
});

describe("Field", () => {
  it("passes what the user types in a number field to the form", async () => {
    const change = vi.fn();
    render(
      <FormContext.Provider value={form(change)}>
        <Field name="cost" />
      </FormContext.Provider>,
    );
    await userEvent.type(screen.getByRole("spinbutton", { name: "Cost" }), "5");
    expect(change).toHaveBeenCalledWith("cost", "5");
  });

  it("renders nothing for a hidden field", () => {
    render(
      <FormContext.Provider value={form(vi.fn(), { isVisible: () => false })}>
        <Field name="note" />
      </FormContext.Provider>,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("locks a field the form says is locked", () => {
    render(
      <FormContext.Provider value={form(vi.fn(), { locked: { note: true } })}>
        <Field name="note" />
      </FormContext.Provider>,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
  });

  it("throws for a name the form does not have", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <FormContext.Provider value={form()}>
          <Field name="nope" />
        </FormContext.Provider>,
      ),
    ).toThrow(/no field "nope"/);
  });
});

describe("Section", () => {
  it("groups fields under a legend", () => {
    render(
      <Section title="Details">
        <p>inside</p>
      </Section>,
    );
    expect(screen.getByRole("group", { name: "Details" })).toHaveTextContent("inside");
  });
});

describe("TestDataBox", () => {
  beforeEach(() => installMockDataverse());

  it("shows a fill button outside production", async () => {
    const onFill = vi.fn();
    render(<TestDataBox onFill={onFill} />);
    await userEvent.click(screen.getByRole("button", { name: "Fill with test data" }));
    expect(onFill).toHaveBeenCalledOnce();
  });

  it("renders nothing in production", () => {
    (window.Xrm.Utility as unknown as { getGlobalContext: () => unknown }).getGlobalContext = () => ({
      getClientUrl: () => "https://contoso.crm.dynamics.com",
      organizationSettings: { uniqueName: "contoso" },
    });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<TestDataBox onFill={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("lookup and yesNo specs", () => {
  beforeEach(() => installMockDataverse());

  it("load their options from Dataverse", async () => {
    const options = await lookup({ id: "customer", label: "Customer", table: "account" }).load();
    expect(options.map((o) => o.label)).toEqual(["Air Test Ltd.", "Coastal Ferries Inc."]);
    expect(typeof yesNo).toBe("function");
  });
});
