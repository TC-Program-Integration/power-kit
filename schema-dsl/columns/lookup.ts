/**
 * @file Lookup columns: a link to one record of another table, or to an account or a contact.
 * @description The column is created with its relationship, so both are described here. The target
 * can be a function (() => Finding) or a logical name, so tables may point to each other or to
 * themselves.
 */
import type { ExistingTable } from "../model/existing";
import type { Label } from "../core/label";
import type { Table } from "../model/table";
import { columnBase, type ColumnBase, type ColumnOptions } from "./base";

/** The table a lookup points to: a function returning it, or its logical name. */
export type LookupTarget = (() => Table | ExistingTable) | string;

/**
 * What happens to the records that point to a deleted record: the link is cleared ("removeLink"),
 * the delete is refused ("restrict"), or they are deleted with it and follow its owner ("parental").
 */
export type Cascade = "removeLink" | "restrict" | "parental";

/** Options of a lookup. */
export interface LookupOptions extends ColumnOptions {
  readonly target: LookupTarget;
  /** Schema name of the relationship. Default <prefix>_<target>_<table>_<column>, without repeating the prefix. */
  readonly relationship?: string;
  /** Default "removeLink". */
  readonly cascade?: Cascade;
  /** The label of the related records' list on the target's form. Default the table's plural name. */
  readonly menu?: Label;
}

/** A lookup column and its one-to-many relationship. */
export interface LookupColumn extends ColumnBase {
  readonly kind: "lookup";
  readonly target: LookupTarget;
  readonly relationship: string | undefined;
  readonly cascade: Cascade;
  readonly menu: Label | undefined;
  /** For writes through the Web API: "<navigationProperty>@odata.bind". Case-sensitive. */
  readonly navigationProperty: string;
  /** For reads through the Web API: "_<logical name>_value". */
  readonly webApiValue: string;
}

/** Options of a customer lookup (an account or a contact). */
export interface CustomerOptions extends ColumnOptions {
  /** Schema names of the two relationships. Default <prefix>_<table>_<column>_account and …_contact. */
  readonly relationships?: { readonly account?: string; readonly contact?: string };
}

/** A customer column: points to an account or a contact. */
export interface CustomerColumn extends ColumnBase {
  readonly kind: "customer";
  readonly relationships: { readonly account: string | undefined; readonly contact: string | undefined };
  readonly navigationProperty: string;
  readonly webApiValue: string;
}

/** A link to a record of another table (or of the same table). */
export function lookup(schemaName: string, options: LookupOptions): LookupColumn {
  const base = columnBase(schemaName, options);
  return {
    ...base,
    kind: "lookup",
    target: options.target,
    relationship: options.relationship,
    cascade: options.cascade ?? "removeLink",
    menu: options.menu,
    navigationProperty: schemaName,
    webApiValue: `_${base.logicalName}_value`,
  };
}

/** A link to an account or a contact. */
export function customer(schemaName: string, options: CustomerOptions): CustomerColumn {
  const base = columnBase(schemaName, options);
  return {
    ...base,
    kind: "customer",
    relationships: { account: options.relationships?.account, contact: options.relationships?.contact },
    navigationProperty: schemaName,
    webApiValue: `_${base.logicalName}_value`,
  };
}
