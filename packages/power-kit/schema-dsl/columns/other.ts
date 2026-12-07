/**
 * @file Yes/no, date, file and image columns.
 */
import type { Label } from "../core/label";
import { columnBase, type ColumnBase, type ColumnOptions } from "./base";

/** Options of a yes/no column. */
export interface YesNoOptions extends ColumnOptions {
  /** Labels of the two values. Default Yes/Oui and No/Non. */
  readonly yes?: Label;
  readonly no?: Label;
  /** Default false. */
  readonly default?: boolean;
}

/** A yes/no column. */
export interface YesNoColumn extends ColumnBase {
  readonly kind: "yesNo";
  readonly yes: Label;
  readonly no: Label;
  readonly default: boolean;
}

/** How a date is stored: a calendar date, a moment shown in the user's time zone, or the same date and time for everyone. */
export type DateBehavior = "dateOnly" | "userLocal" | "timeZoneIndependent";

/** Options of a date column. */
export interface DateOptions extends ColumnOptions {
  /** Default "dateOnly". Changing it later is one-way and only from "userLocal". */
  readonly behavior?: DateBehavior;
  /** "date" or "dateTime". A "dateOnly" column always shows a date. */
  readonly format?: "date" | "dateTime";
}

/** A date column. */
export interface DateColumn extends ColumnBase {
  readonly kind: "date";
  readonly behavior: DateBehavior;
  readonly format: "date" | "dateTime";
}

/** Options of a file or image column. */
export interface FileOptions extends ColumnOptions {
  /** Largest file in KB. Files: up to 10,485,760 (default 32,768). Images: up to 30,720 (default 10,240). */
  readonly maxSizeKb?: number;
}

/** Options of an image column. */
export interface ImageOptions extends FileOptions {
  /** The table's picture. Only one image of a table can be it. */
  readonly primary?: boolean;
}

/** A file or image column. */
export interface FileColumn extends ColumnBase {
  readonly kind: "file" | "image";
  readonly maxSizeKb: number;
  readonly primary: boolean;
}

/** A yes/no column. */
export function yesNo(schemaName: string, options: YesNoOptions): YesNoColumn {
  return {
    ...columnBase(schemaName, options),
    kind: "yesNo",
    yes: options.yes ?? { en: "Yes", fr: "Oui" },
    no: options.no ?? { en: "No", fr: "Non" },
    default: options.default ?? false,
  };
}

/** A date, or a date and time. */
export function date(schemaName: string, options: DateOptions): DateColumn {
  const behavior = options.behavior ?? "dateOnly";
  const format = behavior === "dateOnly" ? "date" : (options.format ?? "dateTime");
  return { ...columnBase(schemaName, options), kind: "date", behavior, format };
}

/**
 * A file attached to the record. Not searchable by default: Dataverse never allows file columns in
 * Advanced find, so a true value is refused by validation.
 */
export function file(schemaName: string, options: FileOptions): FileColumn {
  return {
    ...columnBase(schemaName, { ...options, searchable: options.searchable ?? false }),
    kind: "file",
    maxSizeKb: options.maxSizeKb ?? 32_768,
    primary: false,
  };
}

/** An image. Not searchable by default, for the same reason as a file. */
export function image(schemaName: string, options: ImageOptions): FileColumn {
  return {
    ...columnBase(schemaName, { ...options, searchable: options.searchable ?? false }),
    kind: "image",
    maxSizeKb: options.maxSizeKb ?? 10_240,
    primary: options.primary ?? false,
  };
}
