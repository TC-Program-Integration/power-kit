/**
 * @file Status reasons: the steps a record goes through, kept in the built-in Status Reason column.
 * @description Every table has the states Active (0) and Inactive (1), with the reasons Active (1) and
 * Inactive (2). A table can add its own reasons under each state; they follow the same value rule
 * as choices.
 */
import { toOption, type ChoiceOption, type OptionSpec } from "./choices";
import type { Label } from "../core/label";
import type { Project, ValueStyle } from "./project";

/** The reasons a table adds, by state, and new labels for the two states. */
export interface StatusSpec<A extends string, I extends string> {
  readonly active?: Readonly<Record<A, OptionSpec>>;
  readonly inactive?: Readonly<Record<I, OptionSpec>>;
  readonly stateLabels?: { readonly active?: Label; readonly inactive?: Label };
  /** Default "prefixed". */
  readonly values?: ValueStyle;
}

/** A table's status reasons, in their written order. */
export interface StatusReasons<A extends string = string, I extends string = string> {
  readonly active: Readonly<Record<A, ChoiceOption>>;
  readonly inactive: Readonly<Record<I, ChoiceOption>>;
  readonly order: { readonly active: readonly string[]; readonly inactive: readonly string[] };
  readonly stateLabels: { readonly active: Label | undefined; readonly inactive: Label | undefined };
  readonly values: ValueStyle;
}

/** The status reasons a table adds to the built-in ones. */
export function statusReasons<A extends string = never, I extends string = never>(
  project: Project,
  spec: StatusSpec<A, I>,
): StatusReasons<A, I> {
  const values = spec.values ?? "prefixed";
  const build = <K extends string>(specs: Readonly<Record<K, OptionSpec>> | undefined) =>
    Object.fromEntries(
      Object.entries<OptionSpec>(specs ?? {}).map(([key, s]) => [key, toOption(project, s, values)]),
    ) as Record<K, ChoiceOption>;
  return {
    active: build(spec.active),
    inactive: build(spec.inactive),
    order: { active: Object.keys(spec.active ?? {}), inactive: Object.keys(spec.inactive ?? {}) },
    stateLabels: { active: spec.stateLabels?.active, inactive: spec.stateLabels?.inactive },
    values,
  };
}
