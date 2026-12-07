/**
 * @file Gathers what a schema implies: lookup targets, the global choices its columns use, the
 * existing tables it points to and every relationship, each with its final name.
 * @description Used by validate() and serialize(), so both see the same names.
 */
import { CHOICE_SET, isChoiceSet, type ChoiceSet, type ExistingChoice } from "./choices";
import type { Cascade, Column, CustomerColumn, LookupColumn } from "../columns";
import type { Schema } from "./define";
import type { ExistingTable } from "./existing";
import type { Label } from "../core/label";
import { withoutPrefix } from "../core/names";
import type { Table } from "./table";

/** A lookup target once resolved, or the name that couldn't be resolved. */
export type Target = Table | ExistingTable | { readonly kind: "unknown"; readonly logicalName: string };

/** A one-to-many relationship made by a lookup column. */
export interface OneToMany {
  readonly kind: "oneToMany";
  readonly schemaName: string;
  readonly referenced: Target;
  readonly referencing: Table;
  readonly lookup: LookupColumn;
  readonly cascade: Cascade;
  readonly menu: Label | undefined;
}

/** The two relationships of a customer column. */
export interface Customer {
  readonly kind: "customer";
  readonly referencing: Table;
  readonly lookup: CustomerColumn;
  readonly account: string;
  readonly contact: string;
}

/** Everything collect() finds. */
export interface Collected {
  readonly oneToMany: readonly OneToMany[];
  readonly customers: readonly Customer[];
  readonly globalChoices: readonly ChoiceSet[];
  readonly existingChoices: readonly ExistingChoice[];
  readonly existingTables: readonly ExistingTable[];
}

/** The table a lookup points to. */
export function resolveTarget(schema: Schema, column: LookupColumn): Target {
  if (typeof column.target === "function") return column.target();
  const name = column.target.toLowerCase();
  const found: Target | undefined =
    schema.tables.find((t) => t.logicalName === name) ??
    schema.existing.find((e): e is ExistingTable => e.kind === "existingTable" && e.logicalName === name);
  return found ?? { kind: "unknown", logicalName: name };
}

/** Every column of a table, the primary one first. */
export function allColumns(table: Table): Column[] {
  return [table.primary, ...Object.values(table.columns)];
}

/** Collects the relationships, choices and existing tables a schema implies. */
export function collect(schema: Schema): Collected {
  const prefix = schema.project.publisher.prefix;
  const oneToMany: OneToMany[] = [];
  const customers: Customer[] = [];
  // By object, not by name: one choice used by several columns counts once, two choices with one name both stay (validate reports them)
  const globals = new Set<ChoiceSet>();
  const existingChoices = new Map<string, ExistingChoice>();
  const existingTables = new Map<string, ExistingTable>();
  for (const item of schema.existing) {
    if (item.kind === "existingTable") existingTables.set(item.logicalName, item);
    else existingChoices.set(item.logicalName, item);
  }
  for (const set of schema.choices) globals.add(set);

  for (const table of schema.tables) {
    for (const column of allColumns(table)) {
      if (column.kind === "lookup") {
        const target = resolveTarget(schema, column);
        if (target.kind === "existingTable") existingTables.set(target.logicalName, target);
        const name = column.relationship ?? defaultRelationship(prefix, target.logicalName, table, column.logicalName);
        oneToMany.push({
          kind: "oneToMany",
          schemaName: name,
          referenced: target,
          referencing: table,
          lookup: column,
          cascade: column.cascade,
          menu: column.menu,
        });
      } else if (column.kind === "customer") {
        const base = `${prefix}_${withoutPrefix(table.logicalName)}_${withoutPrefix(column.logicalName)}`;
        customers.push({
          kind: "customer",
          referencing: table,
          lookup: column,
          account: column.relationships.account ?? `${base}_account`,
          contact: column.relationships.contact ?? `${base}_contact`,
        });
      } else if (column.kind === "choice" || column.kind === "multiChoice") {
        const set = column.set;
        if (!isChoiceSet(set)) existingChoices.set(set.logicalName, set);
        else if (set[CHOICE_SET].kind === "global") globals.add(set);
      }
    }
  }
  for (const m of schema.manyToMany) {
    for (const t of [m.tableA, m.tableB]) if (t.kind === "existingTable") existingTables.set(t.logicalName, t);
  }
  return {
    oneToMany,
    customers,
    globalChoices: [...globals.values()],
    existingChoices: [...existingChoices.values()],
    existingTables: [...existingTables.values()],
  };
}

/** <prefix>_<target>_<table>_<column>, each without its own prefix. */
function defaultRelationship(prefix: string, target: string, table: Table, column: string): string {
  return `${prefix}_${withoutPrefix(target)}_${withoutPrefix(table.logicalName)}_${withoutPrefix(column)}`;
}
