/**
 * @file Tables.
 * @description table() returns a typed table: code reads its names from it
 * (Request.columns.dueDate.logicalName, Request.entitySetName, Request.status.Draft) instead of
 * retyping them.
 */
import type { ChoiceOption } from "./choices";
import type { Column, TextColumn } from "../columns";
import type { Label } from "../core/label";
import { logicalName, pluralSetName } from "../core/names";
import type { StatusReasons } from "./status";

/** An alternate key: columns whose values together identify one record. */
export interface KeySpec<C extends string> {
  readonly display: Label;
  /** Code names of the columns ("primary" is the primary column). */
  readonly columns: readonly (C | "primary")[];
}

/** Options of a table. */
export interface TableOptions<C extends Record<string, Column>, A extends string, I extends string> {
  readonly display: Label;
  readonly plural: Label;
  readonly description: Label;
  /** "user": records have an owner (user or team). "organization": everyone shares them. Can't change later. */
  readonly ownership: "user" | "organization";
  /** The name column shown in lists and lookups. Must be a text column. */
  readonly primary: TextColumn;
  /** The other columns, by the name code uses for them. */
  readonly columns: C;
  readonly keys?: Readonly<Record<string, KeySpec<Extract<keyof C, string>>>>;
  /** Status reasons added to the built-in Active and Inactive. */
  readonly status?: StatusReasons<A, I>;
  /** Changes kept in the audit history (when auditing is on for the environment). Default true. */
  readonly audit?: boolean;
  /** Notes and attachments on records. Can't be turned off once on. Default false. */
  readonly notes?: boolean;
  /** Activities (emails, tasks…) on records. Can't be turned off once on. Default false. */
  readonly activities?: boolean;
  /** New records can be made with a quick create form. Default true. */
  readonly quickCreate?: boolean;
  readonly changeTracking?: boolean;
  readonly duplicateDetection?: boolean;
  /** The Web API name of the table's records. Default the English plural of the logical name. */
  readonly entitySetName?: string;
  /** The old schema name when this table replaces a renamed one. */
  readonly previously?: string;
}

/** An alternate key, as the table keeps it. */
export interface TableKey {
  readonly code: string;
  readonly schemaName: string;
  readonly display: Label;
  readonly columns: readonly string[];
}

/** A table of the schema. */
export interface Table<
  C extends Record<string, Column> = Record<string, Column>,
  A extends string = string,
  I extends string = string,
> {
  readonly kind: "table";
  readonly schemaName: string;
  readonly logicalName: string;
  readonly entitySetName: string;
  readonly primaryId: string;
  readonly display: Label;
  readonly plural: Label;
  readonly description: Label;
  readonly ownership: "user" | "organization";
  readonly primary: TextColumn;
  readonly columns: C;
  readonly keys: readonly TableKey[];
  readonly statusReasons: StatusReasons<A, I> | undefined;
  /** The stored values of the states. */
  readonly state: { readonly Active: 0; readonly Inactive: 1 };
  /** The stored values of every status reason, built-in ones included. */
  readonly status: { readonly Active: 1; readonly Inactive: 2 } & Readonly<Record<A | I, number>>;
  readonly settings: {
    readonly audit: boolean;
    readonly notes: boolean;
    readonly activities: boolean;
    readonly quickCreate: boolean;
    readonly changeTracking: boolean;
    readonly duplicateDetection: boolean;
  };
  readonly previously: string | undefined;
}

/** A table. */
export function table<C extends Record<string, Column>, A extends string = never, I extends string = never>(
  schemaName: string,
  options: TableOptions<C, A, I>,
): Table<C, A, I> {
  const logical = logicalName(schemaName);
  const byCode: Partial<Record<string, Column>> = options.columns;
  const columnName = (code: string) => (code === "primary" ? options.primary.logicalName : byCode[code]?.logicalName);
  const keySpecs: Record<string, KeySpec<string>> = options.keys ?? {};
  const keys = Object.entries(keySpecs).map(([code, spec]) => ({
    code,
    schemaName: `${schemaName}_${code}`,
    display: spec.display,
    columns: spec.columns.map((c) => columnName(c) ?? `?${c}`),
  }));
  const reasons = options.status;
  const custom = Object.fromEntries(
    [
      ...Object.entries<ChoiceOption>(reasons?.active ?? {}),
      ...Object.entries<ChoiceOption>(reasons?.inactive ?? {}),
    ].map(([key, o]) => [key, o.value]),
  );
  return {
    kind: "table",
    schemaName,
    logicalName: logical,
    entitySetName: options.entitySetName ?? pluralSetName(logical),
    primaryId: `${logical}id`,
    display: options.display,
    plural: options.plural,
    description: options.description,
    ownership: options.ownership,
    primary: options.primary,
    columns: options.columns,
    keys,
    statusReasons: reasons,
    state: { Active: 0, Inactive: 1 },
    status: { ...custom, Active: 1, Inactive: 2 } as Table<C, A, I>["status"],
    settings: {
      audit: options.audit ?? true,
      notes: options.notes ?? false,
      activities: options.activities ?? false,
      quickCreate: options.quickCreate ?? true,
      changeTracking: options.changeTracking ?? false,
      duplicateDetection: options.duplicateDetection ?? false,
    },
    previously: options.previously,
  };
}
