import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  dateTime,
  Field,
  fileUpload,
  FileUploadField,
  formatMultiChoice,
  FormContext,
  LanguageProvider,
  LookupField,
  lookupPicker,
  parseDateTime,
  parseMultiChoice,
  parseSwitch,
  text,
  time,
  toggle,
  useFormState,
  useSaveBar,
  type MultiSelectSpec,
} from "@ui";

const multiSpec: MultiSelectSpec = {
  kind: "multiChoice",
  id: "tags",
  label: { en: "Tags", fr: "Étiquettes" },
  required: true,
  load: () =>
    Promise.resolve([
      { value: "1", label: "Alpha" },
      { value: "2", label: "Beta" },
    ]),
};

const formSpecs = {
  title: text({ id: "title", label: "Title", required: true }),
  when: dateTime({ id: "when", label: "When" }),
  at: time({ id: "at", label: "At" }),
  active: toggle({ id: "active", label: "Active", required: true }),
  tags: multiSpec,
  doc: fileUpload({ id: "doc", label: "Document" }),
  owner: lookupPicker({ id: "owner", label: "Owner", table: "systemuser" }),
};

/** Harness exercising useFormState and Field with all new field kinds. */
function DemoForm() {
  const form = useFormState(formSpecs);
  return (
    <FormContext.Provider value={form.context}>
      <Field name="title" />
      <Field name="when" />
      <Field name="at" />
      <Field name="active" />
      <Field name="tags" />
      <Field name="doc" />
      <Field name="owner" />
      <button type="button" onClick={() => form.validate()}>
        Validate
      </button>
      <button
        type="button"
        onClick={() => {
          form.reset();
        }}
      >
        Reset
      </button>
      <span data-testid="dirty">{String(form.isDirty)}</span>
    </FormContext.Provider>
  );
}

describe("useFormState and new field kinds", () => {
  it("loads async options, tracks dirty state, validates required fields, and resets", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider initial="en">
        <DemoForm />
      </LanguageProvider>,
    );
    expect(await screen.findByLabelText("Alpha")).toBeInTheDocument();
    expect(screen.getByTestId("dirty")).toHaveTextContent("false");

    await user.click(screen.getByRole("button", { name: "Validate" }));
    expect(screen.getByText("Enter title.")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Title/), "Hello");
    await user.click(screen.getByRole("switch"));
    await user.click(screen.getByLabelText("Alpha"));
    expect(screen.getByTestId("dirty")).toHaveTextContent("true");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByTestId("dirty")).toHaveTextContent("false");
  });

  it("handles FileUploadField size limit and clear, plus LookupField browse and clear", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onFile = vi.fn();
    render(
      <LanguageProvider initial="en">
        <FileUploadField
          spec={fileUpload({ id: "f1", label: "Attachment", maxBytes: 10 })}
          value="ok.txt"
          onChange={onChange}
          onFile={onFile}
        />
      </LanguageProvider>,
    );
    const input = screen.getByLabelText<HTMLInputElement>("Attachment");
    fireEvent.change(input, { target: { files: [new File(["0123456789012345"], "big.txt", { type: "text/plain" })] } });
    expect(screen.getByText(/exceeds/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(onFile).toHaveBeenCalledWith(null);

    const onPick = vi.fn();
    const onLookupChange = vi.fn();
    render(
      <LanguageProvider initial="en">
        <LookupField
          spec={lookupPicker({ id: "l1", label: "Account", table: "account" })}
          value=""
          onChange={onLookupChange}
          onPickRecords={onPick}
          onBrowse={() => Promise.resolve([{ id: "id-1", name: "Contoso", entityType: "account" }])}
        />
      </LanguageProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => {
      expect(onLookupChange).toHaveBeenCalledWith("id-1");
    });
    expect(onPick).toHaveBeenCalledWith([{ id: "id-1", name: "Contoso", entityType: "account" }]);
  });

  it("supports useSaveBar.markDirty() and new form parsers", async () => {
    const { result } = renderHook(() => useSaveBar(() => Promise.resolve(undefined)));
    act(() => {
      result.current.ready();
    });
    await act(async () => result.current.save());
    expect(result.current.saveDisabled).toBe(true);
    act(() => {
      result.current.markDirty();
    });
    expect(result.current.saveDisabled).toBe(false);

    expect(parseDateTime("2026-12-15T10:30")).toBe("2026-12-15T10:30");
    expect(parseDateTime(" ")).toBeNull();
    expect(parseSwitch("true")).toBe(true);
    expect(parseSwitch("false")).toBe(false);
    expect(parseMultiChoice("1, 9")).toEqual(["1", "9"]);
    expect(parseMultiChoice("")).toEqual([]);
    expect(formatMultiChoice(["1", "9"])).toBe("1,9");
    expect(formatMultiChoice([])).toBeNull();
  });
});
