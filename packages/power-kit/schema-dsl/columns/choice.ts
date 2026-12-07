/**
 * @file Choice columns: one option, or several (multi-select).
 */
import type { ChoiceSet, ExistingChoice } from "../model/choices";
import { columnBase, type ColumnBase, type ColumnOptions } from "./base";

/** Options of a choice column. */
export interface ChoiceColumnOptions extends ColumnOptions {
  /** The options: a globalChoice, a localChoice, or an existingChoice. */
  readonly set: ChoiceSet | ExistingChoice;
  /** The value selected on new records (the stored value, for example RequestType.New.value). */
  readonly default?: number;
}

/** A choice column. */
export interface ChoiceColumn extends ColumnBase {
  readonly kind: "choice" | "multiChoice";
  readonly set: ChoiceSet | ExistingChoice;
  readonly default: number | undefined;
}

/** A column holding one option of a set. */
export function choice(schemaName: string, options: ChoiceColumnOptions): ChoiceColumn {
  return { ...columnBase(schemaName, options), kind: "choice", set: options.set, default: options.default };
}

/** A column holding any number of options of a set. */
export function multiChoice(schemaName: string, options: ChoiceColumnOptions): ChoiceColumn {
  return { ...columnBase(schemaName, options), kind: "multiChoice", set: options.set, default: options.default };
}
