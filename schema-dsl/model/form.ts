/**
 * @file Forms (solution component type 60).
 * @description form() describes a form of a table of the schema: tabs, each with sections, each with the
 * columns it shows. Columns are named by the code name the table uses ("primary" is the primary column), so a
 * misspelt column is a type error, and one that slipped through is reported by validate().
 */
import type { Label } from "../core/label";
import { columnLogicalName } from "./columnRefs";
import type { Table } from "./table";

/** The kind of form. "main" is the form people open a record with. */
export type FormType = "main" | "quickCreate" | "quickView" | "card";

/** The code names a form or view of table T can show. */
export type ColumnCode<T extends Table> = Extract<keyof T["columns"], string> | "primary";

/** A section: a titled group of columns. */
export interface FormSection<T extends Table> {
  readonly display: Label;
  readonly columns: readonly ColumnCode<T>[];
}

/** A tab: a titled page of the form, holding sections. */
export interface FormTab<T extends Table> {
  readonly display: Label;
  readonly sections: readonly FormSection<T>[];
}

/** Options of a form. */
export interface FormOptions<T extends Table> {
  /** The table the form belongs to. It must be listed in the schema's tables. */
  readonly table: T;
  readonly display: Label;
  readonly description?: Label;
  /** Default "main". */
  readonly type?: FormType;
  readonly tabs: readonly FormTab<T>[];
}

/** A form, as the schema keeps it: column names are final, and a code the table doesn't have is "?code". */
export interface Form {
  readonly kind: "form";
  readonly schemaName: string;
  readonly table: Table;
  readonly display: Label;
  readonly description: Label | undefined;
  readonly type: FormType;
  readonly tabs: readonly {
    readonly display: Label;
    readonly sections: readonly { readonly display: Label; readonly columns: readonly string[] }[];
  }[];
}

/** A form of a table. */
export function form<T extends Table>(schemaName: string, options: FormOptions<T>): Form {
  const name = (code: string) => columnLogicalName(options.table, code);
  return {
    kind: "form",
    schemaName,
    table: options.table,
    display: options.display,
    description: options.description,
    type: options.type ?? "main",
    tabs: options.tabs.map((tab) => ({
      display: tab.display,
      sections: tab.sections.map((s) => ({ display: s.display, columns: s.columns.map(name) })),
    })),
  };
}
