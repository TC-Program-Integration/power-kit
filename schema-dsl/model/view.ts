/**
 * @file Views (solution component type 26).
 * @description view() describes a view of a table of the schema: its query type (public, quickFind,
 * lookup, associated), columns, sort order, optional filter conditions, and default flag.
 */
import type { Label } from "../core/label";
import { columnLogicalName } from "./columnRefs";
import type { ColumnCode } from "./form";
import type { Table } from "./table";

/** Supported Dataverse SavedQuery view types. */
export type ViewQueryType = "public" | "quickFind" | "lookup" | "associated";

/** Supported filter operators for declarative view conditions. */
export type ViewFilterOperator = "eq" | "ne" | "gt" | "ge" | "lt" | "le" | "null" | "notNull" | "like";

/** One declarative filter condition on a view's table. */
export interface ViewCondition<T extends Table> {
  readonly column: ColumnCode<T>;
  readonly operator: ViewFilterOperator;
  readonly value?: string | number | boolean;
}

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
  /** View category; defaults to "public". */
  readonly queryType?: ViewQueryType;
  readonly display: Label;
  readonly description?: Label;
  /** The columns listed, left to right. */
  readonly columns: readonly ViewColumn<T>[];
  readonly sortBy?: readonly ViewSort<T>[];
  /** Optional AND filter conditions applied to the view. */
  readonly filter?: readonly ViewCondition<T>[];
  /** The view shown first for the table. At most one per table. Default false. */
  readonly isDefault?: boolean;
}

/** A serialized filter condition with resolved logical column name. */
export interface ResolvedViewCondition {
  readonly column: string;
  readonly operator: ViewFilterOperator;
  readonly value: string | number | boolean | undefined;
}

/** A view, as the schema keeps it: column names are final, and a code the table doesn't have is "?code". */
export interface View {
  readonly kind: "view";
  readonly schemaName: string;
  readonly table: Table;
  readonly queryType: ViewQueryType;
  readonly display: Label;
  readonly description: Label | undefined;
  readonly columns: readonly { readonly column: string; readonly width: number | undefined }[];
  readonly sortBy: readonly { readonly column: string; readonly direction: "asc" | "desc" }[];
  readonly filter: readonly ResolvedViewCondition[];
  readonly isDefault: boolean;
}

/** A view of a table. */
export function view<T extends Table>(schemaName: string, options: ViewOptions<T>): View {
  const name = (code: string) => columnLogicalName(options.table, code);
  return {
    kind: "view",
    schemaName,
    table: options.table,
    queryType: options.queryType ?? "public",
    display: options.display,
    description: options.description,
    columns: options.columns.map((c) =>
      typeof c === "string" ? { column: name(c), width: undefined } : { column: name(c.column), width: c.width },
    ),
    sortBy: (options.sortBy ?? []).map((s) => ({ column: name(s.column), direction: s.direction ?? "asc" })),
    filter: (options.filter ?? []).map((f) => ({ column: name(f.column), operator: f.operator, value: f.value })),
    isDefault: options.isDefault ?? false,
  };
}
