/**
 * @file Views (solution component type 26).
 * @description view() describes a public view of a table of the schema: the columns it lists, how they are
 * sorted and whether it is the table's default view. Columns are named by the table's code names.
 */
import type { Label } from "../core/label";
import { columnLogicalName } from "./columnRefs";
import type { ColumnCode } from "./form";
import type { Table } from "./table";

/** A column of a view: its code name, or the code name and a width in pixels. */
export type ViewColumn<T extends Table> = ColumnCode<T> | { readonly column: ColumnCode<T>; readonly width: number };

/** A sort of a view. */
export interface ViewSort<T extends Table> {
  readonly column: ColumnCode<T>;
  /** Default "asc". */
  readonly direction?: "asc" | "desc";
}

/** Options of a view. */
export interface ViewOptions<T extends Table> {
  /** The table the view belongs to. It must be listed in the schema's tables. */
  readonly table: T;
  readonly display: Label;
  readonly description?: Label;
  /** The columns listed, left to right. */
  readonly columns: readonly ViewColumn<T>[];
  readonly sortBy?: readonly ViewSort<T>[];
  /** The view shown first for the table. At most one per table. Default false. */
  readonly isDefault?: boolean;
}

/** A view, as the schema keeps it: column names are final, and a code the table doesn't have is "?code". */
export interface View {
  readonly kind: "view";
  readonly schemaName: string;
  readonly table: Table;
  readonly display: Label;
  readonly description: Label | undefined;
  readonly columns: readonly { readonly column: string; readonly width: number | undefined }[];
  readonly sortBy: readonly { readonly column: string; readonly direction: "asc" | "desc" }[];
  readonly isDefault: boolean;
}

/** A public view of a table. */
export function view<T extends Table>(schemaName: string, options: ViewOptions<T>): View {
  const name = (code: string) => columnLogicalName(options.table, code);
  return {
    kind: "view",
    schemaName,
    table: options.table,
    display: options.display,
    description: options.description,
    columns: options.columns.map((c) =>
      typeof c === "string" ? { column: name(c), width: undefined } : { column: name(c.column), width: c.width },
    ),
    sortBy: (options.sortBy ?? []).map((s) => ({ column: name(s.column), direction: s.direction ?? "asc" })),
    isDefault: options.isDefault ?? false,
  };
}
