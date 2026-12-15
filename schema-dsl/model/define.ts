/**
 * @file The schema: everything a project defines, in one object.
 * @description schema/index.ts exports `defineSchema(project, { tables, … })` as its default export;
 * the build validates it and writes dist/schema.json from it.
 */
import type { ChoiceSet, ExistingChoice } from "./choices";
import type { ExistingTable } from "./existing";
import type { Form } from "./form";
import type { View } from "./view";
import type { Label } from "../core/label";
import type { Project } from "./project";
import type { Table } from "./table";

/** A many-to-many relationship: records of each table can be linked to any number of the other. */
export interface ManyToMany {
  readonly kind: "manyToMany";
  readonly schemaName: string;
  readonly tableA: Table | ExistingTable;
  readonly tableB: Table | ExistingTable;
  /** Name of the table that stores the links. Default the schema name. */
  readonly intersect: string;
  /** Labels of the related lists on each table's form. Default the other table's plural name. */
  readonly menuA: Label | undefined;
  readonly menuB: Label | undefined;
}

/** What defineSchema takes. Global choices used by columns are found by themselves; list the others here. */
export interface SchemaContents {
  readonly tables: readonly Table[];
  readonly choices?: readonly ChoiceSet[];
  readonly manyToMany?: readonly ManyToMany[];
  /** Existing tables used by lookups are found by themselves; list others here. */
  readonly existing?: readonly (ExistingTable | ExistingChoice)[];
  /** Forms of the tables. Written to dist/schema.json only when serialize() is asked for forms and views. */
  readonly forms?: readonly Form[];
  /** Views of the tables. Written to dist/schema.json only when serialize() is asked for forms and views. */
  readonly views?: readonly View[];
}

/** A whole schema. */
export interface Schema {
  readonly kind: "schema";
  readonly project: Project;
  readonly tables: readonly Table[];
  readonly choices: readonly ChoiceSet[];
  readonly manyToMany: readonly ManyToMany[];
  readonly existing: readonly (ExistingTable | ExistingChoice)[];
  readonly forms: readonly Form[];
  readonly views: readonly View[];
}

/** A many-to-many relationship between two tables (or a table and itself). */
export function manyToMany(
  schemaName: string,
  tableA: Table | ExistingTable,
  tableB: Table | ExistingTable,
  options: { readonly intersect?: string; readonly menuA?: Label; readonly menuB?: Label } = {},
): ManyToMany {
  return {
    kind: "manyToMany",
    schemaName,
    tableA,
    tableB,
    intersect: options.intersect ?? schemaName.toLowerCase(),
    menuA: options.menuA,
    menuB: options.menuB,
  };
}

/** The project's schema. */
export function defineSchema(project: Project, contents: SchemaContents): Schema {
  return {
    kind: "schema",
    project,
    tables: contents.tables,
    choices: contents.choices ?? [],
    manyToMany: contents.manyToMany ?? [],
    existing: contents.existing ?? [],
    forms: contents.forms ?? [],
    views: contents.views ?? [],
  };
}
