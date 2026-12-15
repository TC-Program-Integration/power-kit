/**
 * @file Columns and choices in their dist/schema.json form.
 */
import { CHOICE_SET, choiceOptions, type ChoiceOption, type ChoiceSet } from "../model/choices";
import type { Column, ColumnBase } from "../columns";
import { labelJson, type Label, type Languages } from "../core/label";

/** A JSON object of dist/schema.json. */
export type Json = Record<string, unknown>;

/** Turns labels into their JSON form. */
export type LabelWriter = (label: Label | undefined) => Record<string, string> | undefined;

/** A label writer for the project's languages. */
export function labelWriter(languages: Languages): LabelWriter {
  return (label) => (label ? labelJson(label, languages) : undefined);
}

/** The fields every column has. */
export function columnBaseJson(column: ColumnBase, label: LabelWriter): Json {
  return {
    schemaName: column.schemaName,
    logicalName: column.logicalName,
    display: label(column.display),
    description: label(column.description),
    required: column.required,
    audit: column.audit,
    ...(column.isSecured ? { isSecured: true } : {}),
    searchable: column.searchable,
    previously: column.previously,
  };
}

/** One option. */
export function optionJson(option: ChoiceOption, label: LabelWriter): Json {
  return { value: option.value, label: label(option.label), description: label(option.description) };
}

/** A column, or undefined for lookups and customers, which are written with their relationships. */
export function columnJson(column: Column, label: LabelWriter): Json | undefined {
  const base = { ...columnBaseJson(column, label), type: column.kind };
  switch (column.kind) {
    case "lookup":
    case "customer":
      return undefined;
    case "text":
      return { ...base, maxLength: column.maxLength, format: column.format, autonumber: column.autonumber };
    case "memo":
      return { ...base, maxLength: column.maxLength };
    case "wholeNumber":
    case "bigNumber":
    case "decimal":
    case "money":
    case "float":
      return { ...base, min: column.min, max: column.max, precision: column.precision };
    case "yesNo":
      return { ...base, yes: label(column.yes), no: label(column.no), default: column.default };
    case "date":
      return { ...base, behavior: column.behavior, format: column.format };
    case "file":
    case "image":
      return {
        ...base,
        maxSizeKb: column.maxSizeKb,
        primaryImage: column.kind === "image" ? column.primary : undefined,
      };
    case "choice":
    case "multiChoice": {
      const set = column.set;
      const choice = !(CHOICE_SET in set)
        ? { global: set.logicalName }
        : set[CHOICE_SET].kind === "global"
          ? { global: set[CHOICE_SET].logicalName }
          : { local: { options: choiceOptions(set).map((o) => optionJson(o, label)) } };
      return { ...base, choice, default: column.default };
    }
  }
}

/** A global choice. */
export function globalChoiceJson(set: ChoiceSet, label: LabelWriter): Json {
  const info = set[CHOICE_SET];
  return {
    schemaName: info.schemaName,
    logicalName: info.logicalName,
    display: label(info.display),
    description: label(info.description),
    options: choiceOptions(set).map((o) => optionJson(o, label)),
  };
}
