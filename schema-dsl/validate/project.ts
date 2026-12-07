/**
 * @file Checks of the project: publisher, prefixes, solution, key and id.
 */
import type { Project } from "../model/project";
import type { Problems } from "./problem";

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Checks the project description. */
export function checkProject(project: Project, problems: Problems): void {
  const { prefix, optionPrefix, uniqueName } = project.publisher;
  if (!/^[a-z][a-z0-9]{1,7}$/.test(prefix) || prefix.startsWith("mscrm"))
    problems.error(
      "project.publisher.prefix",
      `The prefix "${prefix}" must be 2 to 8 lower-case letters or digits, start with a letter, and not start with "mscrm" (flows/solution.json).`,
    );
  problems.range(
    "project.publisher.optionPrefix",
    optionPrefix,
    10_000,
    99_999,
    "The option prefix (flows/solution.json optionPrefix)",
  );
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(uniqueName))
    problems.error(
      "project.publisher.uniqueName",
      `The publisher "${uniqueName}" must be its unique name, without spaces (flows/solution.json publisher).`,
    );
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(project.key))
    problems.error(
      "project.key",
      `The key "${project.key}" must be 2 to 31 lower-case letters, digits or dashes, starting with a letter.`,
    );
  if (!GUID.test(project.id))
    problems.error("project.id", `The id "${project.id}" must be a GUID. pnpm schema:init makes one; never change it.`);

  const solution = project.solution.uniqueName;
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(solution))
    problems.error(
      "project.solution.uniqueName",
      `The solution "${solution}" must be a unique name: letters, digits and underscores.`,
    );
  if (solution.toLowerCase() === project.flowsSolution.toLowerCase())
    problems.error(
      "project.solution.uniqueName",
      `The tables need their own solution, not the flows' one ("${solution}" is flows/solution.json uniqueName). A managed import of the flows-only package would remove the tables.`,
    );
  problems.label("project.solution.display", project.solution.display, "The solution's display name");

  const { en, fr } = project.languages;
  if (en === fr) problems.error("project.languages", "English and French need two different language codes.");
}
