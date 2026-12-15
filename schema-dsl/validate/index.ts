/**
 * @file Runs every check on a schema.
 */
import { collect } from "../model/collect";
import type { Schema } from "../model/define";
import { checkChoices } from "./choices";
import { checkColumns } from "./columns";
import { checkFormsViews } from "./formsViews";
import { checkLabels } from "./labels";
import { checkNames } from "./names";
import { Problems, type Problem } from "./problem";
import { checkProject } from "./project";
import { checkRelationships } from "./relationships";

export type { Problem } from "./problem";

/** Every problem of a schema: errors stop the build, warnings are shown. */
export function validate(schema: Schema): Problem[] {
  const problems = new Problems();
  const collected = collect(schema);
  checkProject(schema.project, problems);
  checkNames(schema, collected, problems);
  checkLabels(schema, collected, problems);
  checkColumns(schema, problems);
  checkChoices(schema, collected, problems);
  checkRelationships(schema, collected, problems);
  checkFormsViews(schema, problems);
  if (schema.tables.length === 0)
    problems.warning("tables", "The schema has no tables: pushing it deletes everything the solution owns.");
  return problems.list;
}
