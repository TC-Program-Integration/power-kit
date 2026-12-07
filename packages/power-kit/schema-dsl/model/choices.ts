/**
 * @file Choice sets: the options of a choice column.
 * @description A global choice is shared by several columns; a local one belongs to one column.
 * Option values are written as small numbers (0, 1, 2…) and stored as the publisher's option
 * prefix × 10,000 + n, so code reads RequestType.New.value and nobody types 897630000.
 */
import type { Label } from "../core/label";
import { logicalName } from "../core/names";
import { optionValue, type Project, type ValueStyle } from "./project";

/** Where the description of a choice set is kept: a symbol, so no option name can collide with it. */
export const CHOICE_SET = Symbol("choiceSet");

/** One option as written: [n, label] or [n, label, description]. */
export type OptionSpec = readonly [number, Label] | readonly [number, Label, Label];

/** One option as stored. */
export interface ChoiceOption {
  readonly n: number;
  readonly value: number;
  readonly label: Label;
  readonly description: Label | undefined;
}

/** What a choice set is, apart from its options. */
export interface ChoiceSetInfo {
  readonly kind: "global" | "local";
  /** Global choices only. */
  readonly schemaName: string | undefined;
  readonly logicalName: string | undefined;
  readonly display: Label | undefined;
  readonly description: Label | undefined;
  readonly values: ValueStyle;
  /** The option keys in the written order, which is their display order. */
  readonly keys: readonly string[];
}

/** A choice set: its options by key (RequestType.New), and its description under CHOICE_SET. */
export type ChoiceSet<K extends string = string> = Readonly<Record<K, ChoiceOption>> & {
  readonly [CHOICE_SET]: ChoiceSetInfo;
};

/** A global choice owned by another project or solution: used, never changed. */
export interface ExistingChoice {
  readonly kind: "existingChoice";
  readonly logicalName: string;
}

/** Options of a global choice. */
export interface GlobalChoiceOptions {
  readonly display: Label;
  readonly description: Label;
  /** Default "prefixed". "raw" stores n as written. */
  readonly values?: ValueStyle;
}

/** A global choice, shared by any column that uses it. */
export function globalChoice<K extends string>(
  project: Project,
  schemaName: string,
  options: GlobalChoiceOptions,
  specs: Readonly<Record<K, OptionSpec>>,
): ChoiceSet<K> {
  const values = options.values ?? "prefixed";
  const info: ChoiceSetInfo = {
    kind: "global",
    schemaName,
    logicalName: logicalName(schemaName),
    display: options.display,
    description: options.description,
    values,
    keys: Object.keys(specs),
  };
  return choiceSet(project, info, specs);
}

/** A choice that belongs to one column. */
export function localChoice<K extends string>(
  project: Project,
  specs: Readonly<Record<K, OptionSpec>>,
  options: { readonly values?: ValueStyle } = {},
): ChoiceSet<K> {
  const info: ChoiceSetInfo = {
    kind: "local",
    schemaName: undefined,
    logicalName: undefined,
    display: undefined,
    description: undefined,
    values: options.values ?? "prefixed",
    keys: Object.keys(specs),
  };
  return choiceSet(project, info, specs);
}

/** A global choice the schema uses but doesn't own, for example one made by another project. */
export function existingChoice(name: string): ExistingChoice {
  return { kind: "existingChoice", logicalName: logicalName(name) };
}

/** True for a choice set of the schema, false for an existing choice it only uses. */
export function isChoiceSet(set: ChoiceSet | ExistingChoice): set is ChoiceSet {
  return CHOICE_SET in set;
}

/** The options of a set in their written order. */
export function choiceOptions(set: ChoiceSet): ChoiceOption[] {
  const byKey = set as unknown as Partial<Record<string, ChoiceOption>>;
  return set[CHOICE_SET].keys.flatMap((key) => byKey[key] ?? []);
}

/** Builds the options from their specs. */
function choiceSet<K extends string>(
  project: Project,
  info: ChoiceSetInfo,
  specs: Readonly<Record<K, OptionSpec>>,
): ChoiceSet<K> {
  const options = Object.fromEntries(
    (Object.entries(specs) as [K, OptionSpec][]).map(([key, spec]) => [key, toOption(project, spec, info.values)]),
  ) as Record<K, ChoiceOption>;
  return Object.assign(options, { [CHOICE_SET]: info });
}

/** One option from its spec. */
export function toOption(project: Project, spec: OptionSpec, values: ValueStyle): ChoiceOption {
  return { n: spec[0], value: optionValue(project, spec[0], values), label: spec[1], description: spec[2] };
}
