/**
 * @file What every column has.
 * @description The common options of all column builders and the part of a column they share.
 */
import type { Label } from "../core/label";
import { logicalName } from "../core/names";

/** Whether a value is needed: "required" is enforced by apps (Dataverse calls it ApplicationRequired). */
export type RequiredLevel = "none" | "recommended" | "required";

/** Options every column builder takes. */
export interface ColumnOptions {
  readonly display: Label;
  readonly description: Label;
  /** Default "none". */
  readonly required?: RequiredLevel;
  /** Kept in the audit history when auditing is on. Default true. */
  readonly audit?: boolean;
  /** Column-level security (Field Security Profile required). Default false. */
  readonly isSecured?: boolean;
  /** Offered in Advanced find and column filters. Default true; false for file and image columns, which Dataverse never allows. */
  readonly searchable?: boolean;
  /** The old schema name when this column replaces a renamed one: names can't change in Dataverse. */
  readonly previously?: string;
}

/** The part every column has. */
export interface ColumnBase {
  readonly schemaName: string;
  readonly logicalName: string;
  readonly display: Label;
  readonly description: Label;
  readonly required: RequiredLevel;
  readonly audit: boolean;
  readonly isSecured: boolean;
  readonly searchable: boolean;
  readonly previously: string | undefined;
}

/** Builds the common part of a column from its schema name and options. */
export function columnBase(schemaName: string, options: ColumnOptions): ColumnBase {
  return {
    schemaName,
    logicalName: logicalName(schemaName),
    display: options.display,
    description: options.description,
    required: options.required ?? "none",
    audit: options.audit ?? true,
    isSecured: options.isSecured ?? false,
    searchable: options.searchable ?? true,
    previously: options.previously,
  };
}
