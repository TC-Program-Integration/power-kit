/**
 * @file schema.ts
 * @description The shape of a feature's schema.ts: what it expects to find in Dataverse.
 * `pnpm test:dataverse` checks all of them against the real environment.
 */

/**
 * What a feature expects to find in Dataverse; pnpm test:dataverse checks every feature's schema against the real environment.
 */
export interface FeatureSchema {
  /** The feature folder name, shown in check names. */
  feature: string;
  /** Tables and the columns the code reads or writes. */
  tables: { table: string; columns: string[] }[];
  /**
   * Choice columns. `values` lists option values the code compares against, if any;
   * `labels` lists option labels it compares against.
   */
  choices?: { table: string; column: string; values?: (string | number)[]; labels?: string[] }[];
  /** Records the code finds by name, e.g. a "Personal Vehicle" mode. */
  records?: { table: string; nameColumn: string; contains: string }[];
  /** N:N relationships the code links through. */
  relationships?: { schemaName: string }[];
}
