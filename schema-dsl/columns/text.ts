/**
 * @file Text columns: single line and multiple lines.
 */
import { columnBase, type ColumnBase, type ColumnOptions } from "./base";

/** How a single-line text shows: plain, an email link, a web link, a phone link or a text area. */
export type TextFormat = "text" | "email" | "url" | "phone" | "textArea";

/** Options of a single line of text. */
export interface TextOptions extends ColumnOptions {
  /** 1 to 4,000. Default 100. */
  readonly maxLength?: number;
  /** Default "text". */
  readonly format?: TextFormat;
  /** An autonumber pattern such as "REQ-{SEQNUM:5}". Dataverse fills the value on create. */
  readonly autonumber?: string;
}

/** A single line of text. */
export interface TextColumn extends ColumnBase {
  readonly kind: "text";
  readonly maxLength: number;
  readonly format: TextFormat;
  readonly autonumber: string | undefined;
}

/** Options of a multiple-lines text. */
export interface MemoOptions extends ColumnOptions {
  /** Up to 1,048,576. Default 2,000. */
  readonly maxLength?: number;
}

/** Multiple lines of text. */
export interface MemoColumn extends ColumnBase {
  readonly kind: "memo";
  readonly maxLength: number;
}

/** A single line of text. */
export function text(schemaName: string, options: TextOptions): TextColumn {
  return {
    ...columnBase(schemaName, options),
    kind: "text",
    maxLength: options.maxLength ?? 100,
    format: options.format ?? "text",
    autonumber: options.autonumber,
  };
}

/** Multiple lines of text. */
export function memo(schemaName: string, options: MemoOptions): MemoColumn {
  return { ...columnBase(schemaName, options), kind: "memo", maxLength: options.maxLength ?? 2000 };
}
