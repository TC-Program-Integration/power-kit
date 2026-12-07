/**
 * @file Every column kind, and the union of them.
 */
import type { ChoiceColumn } from "./choice";
import type { CustomerColumn, LookupColumn } from "./lookup";
import type { NumberColumn } from "./numbers";
import type { DateColumn, FileColumn, YesNoColumn } from "./other";
import type { MemoColumn, TextColumn } from "./text";

export * from "./base";
export * from "./choice";
export * from "./lookup";
export * from "./numbers";
export * from "./other";
export * from "./text";

/** Any column. Switch on `kind` to tell them apart. */
export type Column =
  | TextColumn
  | MemoColumn
  | NumberColumn
  | YesNoColumn
  | DateColumn
  | ChoiceColumn
  | LookupColumn
  | CustomerColumn
  | FileColumn;
