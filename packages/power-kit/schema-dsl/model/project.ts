/**
 * @file The project a schema belongs to.
 * @description Holds the publisher (read from flows/solution.json, the single source of the prefixes),
 * the solution the schema goes into, and the project's permanent key and id.
 */
import { DEFAULT_LANGUAGES, type Label, type Languages } from "../core/label";

/** The fields of flows/solution.json the schema reads. */
export interface FlowsSolution {
  readonly uniqueName: string;
  readonly publisher: string;
  readonly prefix: string;
  readonly optionPrefix: number;
}

/** What a project's schema/project.ts passes to defineProject. */
export interface ProjectOptions {
  /** Short permanent name of the project, for example "contoso". Written in the solution description. */
  readonly key: string;
  /** A GUID made once by pnpm schema:init. Form and view ids are derived from it: never change it. */
  readonly id: string;
  /** flows/solution.json: the publisher and its prefixes. */
  readonly publisherFrom: FlowsSolution;
  /** The solution the tables go into. It must not be the flows' solution. */
  readonly solution: { readonly uniqueName: string; readonly display: Label };
  readonly languages?: Languages;
}

/** A project, as the builders and the build use it. */
export interface Project {
  readonly key: string;
  readonly id: string;
  readonly publisher: { readonly uniqueName: string; readonly prefix: string; readonly optionPrefix: number };
  /** Unique name of the flows' solution, kept to refuse the same name for the schema. */
  readonly flowsSolution: string;
  readonly solution: { readonly uniqueName: string; readonly display: Label };
  readonly languages: Languages;
}

/** Describes the project. Checks happen in validate(), so a mistake is reported with the others. */
export function defineProject(options: ProjectOptions): Project {
  return {
    key: options.key,
    id: options.id,
    publisher: {
      uniqueName: options.publisherFrom.publisher,
      prefix: options.publisherFrom.prefix,
      optionPrefix: options.publisherFrom.optionPrefix,
    },
    flowsSolution: options.publisherFrom.uniqueName,
    solution: options.solution,
    languages: options.languages ?? DEFAULT_LANGUAGES,
  };
}

/** How option values are numbered: "prefixed" is the publisher's option prefix × 10,000 + n, "raw" is n. */
export type ValueStyle = "prefixed" | "raw";

/** The stored value of option n. */
export function optionValue(project: Project, n: number, style: ValueStyle): number {
  return style === "prefixed" ? project.publisher.optionPrefix * 10_000 + n : n;
}
