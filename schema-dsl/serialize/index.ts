/**
 * @file The schema in its dist/schema.json form (the contract the Schema as Code plugin reads).
 * @description Tables, columns, choices, relationships and keys are sorted by name, so the file only
 * changes when the schema does; options and status reasons keep their written order, which is the
 * order people see them in. No timestamps.
 */
import { collect, allColumns } from "../model/collect";
import { type ChoiceOption } from "../model/choices";
import type { Schema } from "../model/define";
import type { Table } from "../model/table";
import {
  columnBaseJson,
  columnJson,
  globalChoiceJson,
  labelWriter,
  optionJson,
  type Json,
  type LabelWriter,
} from "./columns";

import { formsViewsJson } from "./formsViews";

export type { Json } from "./columns";

/** The format version this serializer writes. The plugin refuses versions it doesn't know. */
export const FORMAT_VERSION = 1;

const byName = (key: string) => (a: Json, b: Json) => String(a[key]).localeCompare(String(b[key]));

/** What serialize() can be asked for beyond the format version 1 contract. */
export interface SerializeOptions {
  /**
   * Also write the schema's forms and views (top-level `forms` and `views`). Off by default, so the output stays
   * exactly what the Schema as Code plugin reads today (FORMAT_VERSION is unchanged); turn it on once the plugin
   * understands forms and views.
   */
  readonly formsAndViews?: boolean;
}

/** The whole schema as JSON. `generatedBy` names the kit version that wrote it. */
export function serialize(schema: Schema, generatedBy: string, options: SerializeOptions = {}): Json {
  const { project } = schema;
  const label = labelWriter(project.languages);
  const collected = collect(schema);
  const oneToMany = collected.oneToMany.map((r) => ({
    kind: "oneToMany",
    schemaName: r.schemaName,
    referenced: r.referenced.logicalName,
    referencing: r.referencing.logicalName,
    lookup: columnBaseJson(r.lookup, label),
    cascade: r.cascade,
    menu: label(r.menu),
  }));
  const customers = collected.customers.map((c) => ({
    kind: "customer",
    schemaName: c.lookup.schemaName,
    referencing: c.referencing.logicalName,
    lookup: columnBaseJson(c.lookup, label),
    relationships: { account: c.account, contact: c.contact },
  }));
  const manyToMany = schema.manyToMany.map((m) => ({
    kind: "manyToMany",
    schemaName: m.schemaName,
    intersect: m.intersect,
    tableA: m.tableA.logicalName,
    tableB: m.tableB.logicalName,
    menuA: label(m.menuA),
    menuB: label(m.menuB),
  }));
  return {
    format: "schema-as-code",
    formatVersion: FORMAT_VERSION,
    generatedBy,
    project: { key: project.key, id: project.id },
    publisher: project.publisher,
    solution: { uniqueName: project.solution.uniqueName, display: label(project.solution.display) },
    languages: [project.languages.en, project.languages.fr],
    existing: {
      tables: collected.existingTables
        .map((t) => ({ logicalName: t.logicalName, primaryId: t.primaryId, entitySetName: t.entitySetName }))
        .sort(byName("logicalName")),
      choices: collected.existingChoices.map((c) => c.logicalName).sort(),
    },
    choices: collected.globalChoices.map((s) => globalChoiceJson(s, label)).sort(byName("logicalName")),
    tables: schema.tables.map((t) => tableJson(t, label)).sort(byName("logicalName")),
    relationships: [...oneToMany, ...customers, ...manyToMany].sort(byName("schemaName")),
    ...(options.formsAndViews ? formsViewsJson(schema, label) : {}),
  };
}

/** One table. */
function tableJson(table: Table, label: LabelWriter): Json {
  const columns = allColumns(table)
    .slice(1)
    .map((c) => columnJson(c, label))
    .filter((c): c is Json => c !== undefined)
    .sort(byName("logicalName"));
  const status = table.statusReasons;
  const reasons = (order: readonly string[], options: Record<string, ChoiceOption>) =>
    order.map((key) => optionJson(options[key], label));
  return {
    schemaName: table.schemaName,
    logicalName: table.logicalName,
    entitySetName: table.entitySetName,
    primaryId: table.primaryId,
    display: label(table.display),
    plural: label(table.plural),
    description: label(table.description),
    ownership: table.ownership,
    ...table.settings,
    previously: table.previously,
    primary: columnJson(table.primary, label),
    columns,
    status: status && {
      active: reasons(status.order.active, status.active),
      inactive: reasons(status.order.inactive, status.inactive),
      stateLabels: { 0: label(status.stateLabels.active), 1: label(status.stateLabels.inactive) },
    },
    keys: table.keys
      .map((k) => ({ schemaName: k.schemaName, display: label(k.display), columns: k.columns }))
      .sort(byName("schemaName")),
  };
}
