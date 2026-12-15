/**
 * @file Schema as Code: tables, columns, choices, relationships and keys written in TypeScript.
 * @description A project's schema/ folder uses these builders; `pnpm build` checks the result and
 * writes dist/schema.json, which the Schema as Code XrmToolBox plugin pushes to a development
 * environment. See https://tc-program-integration.github.io/docs/tools/libraries/power-kit/schema-dsl/.
 */
export * from "./model/choices";
export * from "./columns";
export { manyToMany, defineSchema, type ManyToMany, type Schema, type SchemaContents } from "./model/define";
export * from "./model/existing";
export {
  form,
  type ColumnCode,
  type Form,
  type FormOptions,
  type FormSection,
  type FormTab,
  type FormType,
} from "./model/form";
export {
  view,
  type ResolvedViewCondition,
  type View,
  type ViewColumn,
  type ViewCondition,
  type ViewFilterOperator,
  type ViewOptions,
  type ViewQueryType,
  type ViewSort,
} from "./model/view";
export { generateTypes, type ColumnReadType, type PayloadOf, type RecordOf } from "./codegen/types";
export { diffSchemas, formatDiff, type SchemaChange, type SchemaDiff } from "./diff";
export * from "./core/label";
export { defineProject, type FlowsSolution, type Project, type ProjectOptions, type ValueStyle } from "./model/project";
export { serialize, FORMAT_VERSION, type Json, type SerializeOptions } from "./serialize";
export * from "./model/status";
export * from "./model/table";
export { validate, type Problem } from "./validate";
