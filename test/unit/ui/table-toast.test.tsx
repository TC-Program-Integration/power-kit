import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, LanguageProvider, ToastRegion, toCsv, useToast, type Column } from "@ui";

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [
  { id: "1", name: "Beta" },
  { id: "2", name: "Alpha" },
];

const columns: Column<Row>[] = [{ key: "name", header: "Name", sortValue: (r) => r.name }];

describe("DataTable enhancements", () => {
  it("sets indeterminate on Select All when partially selected, supports controlled sort, and shows loading spinner", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const { rerender } = render(
      <LanguageProvider initial="en">
        <DataTable
          caption="Items"
          columns={columns}
          rows={rows}
          rowKey={(r) => r.id}
          selectable
          selected={["1"]}
          sort={{ key: "name", direction: "asc" }}
          onSortChange={onSortChange}
        />
      </LanguageProvider>,
    );
    const selectAll = screen.getByLabelText<HTMLInputElement>("Select all");
    expect(selectAll.indeterminate).toBe(true);
    expect(selectAll.checked).toBe(false);

    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortChange).toHaveBeenCalledWith({ key: "name", direction: "desc" });

    rerender(
      <LanguageProvider initial="en">
        <DataTable caption="Items" columns={columns} rows={[]} rowKey={(r) => r.id} loading />
      </LanguageProvider>,
    );
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("serializes CSV with UTF-8 BOM, RFC 4180 quoting, and formula-injection sanitization", () => {
    const csv = toCsv(
      [
        { header: "Nom", value: (r: { a: string; b: string }) => r.a },
        { header: "Note", value: (r: { a: string; b: string }) => r.b },
      ],
      [{ a: 'Été, "2026"', b: "=SUM(A1:A2)" }],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Été, ""2026""",\'=SUM(A1:A2)');
  });
});

describe("useToast and ToastRegion", () => {
  it("shows bilingual toasts, dismisses them, and auto-dismisses after timeout", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useToast(1000));
    act(() => {
      result.current.show({ en: "Copied", fr: "Copié" }, "success");
      result.current.show("Failed", "error", 0);
    });
    expect(result.current.toasts).toHaveLength(2);

    const onDismiss = vi.fn();
    render(
      <LanguageProvider initial="fr">
        <ToastRegion toasts={result.current.toasts} onDismiss={onDismiss} />
      </LanguageProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Copié");
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.toasts).toHaveLength(1);
    act(() => {
      result.current.clear();
    });
    expect(result.current.toasts).toHaveLength(0);
    vi.useRealTimers();
  });
});
