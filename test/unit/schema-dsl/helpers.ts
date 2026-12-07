/**
 * @file A small valid schema for the schema-dsl tests: each test changes one thing and looks at the problems.
 */
import {
  defineProject,
  defineSchema,
  text,
  table,
  validate,
  type Column,
  type Problem,
  type ProjectOptions,
  type Schema,
  type SchemaContents,
  type TableOptions,
} from "@schema-dsl";

/** A label in both languages. */
export const L = (en: string, fr = `${en} (fr)`) => ({ en, fr });

/** Display name and description for a column or a table. */
export const named = (en: string) => ({ display: L(en), description: L(`About ${en}`) });

/** The test project, with optional changes. */
export function testProject(changes: Partial<ProjectOptions> = {}) {
  return defineProject({
    key: "test",
    id: "0b6c1f0e-7a35-4f1f-9d1c-2a7e5c3b9d40",
    publisherFrom: { uniqueName: "TestFlows", publisher: "TestPublisher", prefix: "tst", optionPrefix: 12345 },
    solution: { uniqueName: "TestTables", display: L("Test tables", "Tables de test") },
    ...changes,
  });
}

/** A text column. */
export const textColumn = (schemaName: string) => text(schemaName, named(schemaName));

/** A table with a primary column and the given columns. */
export function testTable<C extends Record<string, Column>>(
  schemaName: string,
  columns: C,
  changes: Partial<TableOptions<C, never, never>> = {},
) {
  return table(schemaName, {
    ...named(schemaName),
    plural: L(`${schemaName}s`),
    ownership: "user",
    primary: textColumn(`${schemaName}Name`),
    columns,
    ...changes,
  });
}

/** A schema with one table, or the given contents. */
export function testSchema(contents: Partial<SchemaContents> = {}, project = testProject()): Schema {
  return defineSchema(project, { tables: [testTable("tst_Thing", { code: textColumn("tst_Code") })], ...contents });
}

/** The errors of a schema, as "path: message". */
export function errors(schema: Schema): string[] {
  return validate(schema)
    .filter((p: Problem) => p.severity === "error")
    .map((p) => `${p.path}: ${p.message}`);
}

/** The warnings of a schema, as "path: message". */
export function warnings(schema: Schema): string[] {
  return validate(schema)
    .filter((p: Problem) => p.severity === "warning")
    .map((p) => `${p.path}: ${p.message}`);
}
