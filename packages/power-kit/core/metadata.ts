/**
 * @file metadata.ts
 * @description Reads Dataverse table metadata: entity set names, primary keys, choice
 * options and relationship definitions. Results are cached for the lifetime of the page.
 *
 * Choice options always come from here, never from values typed in the code, so a label
 * or option added in Dataverse shows up without a code change.
 */

import { formatOptions, loadColumnOptions, type RawColumnOptions } from "./metadataOptions";
import { currentUserLanguage, type UserLanguage } from "./user";
import { bindPath, type DataRecord, getJson, textOf, WebApiError } from "./webApi";
import { getXrm } from "./xrm";

/** One selectable option of a Choice or Yes/No column. */
export interface ColumnOption {
  value: string;
  label: string;
}

/** The parts of an N:N relationship definition code usually needs. */
export interface ManyToManyRelationship {
  SchemaName: string;
  Entity1LogicalName: string;
  Entity2LogicalName: string;
  /** Navigation property on Entity1 that lists the related Entity2 records (used in $expand). */
  Entity1NavigationPropertyName: string;
  /** Navigation property on Entity2 that lists the related Entity1 records (used in $expand). */
  Entity2NavigationPropertyName: string;
}

const entityCache = new Map<string, Promise<Xrm.Metadata.EntityMetadata>>();
const optionsCache = new Map<string, Promise<RawColumnOptions>>();

/** Resolves the active language from `language` or the Dynamics user context, defaulting to "en". */
function activeLanguage(language?: UserLanguage): UserLanguage {
  if (language) return language;
  try {
    return currentUserLanguage();
  } catch {
    return "en";
  }
}

export const Metadata = {
  /** Table metadata (entity set name, primary id and name columns), cached. */
  entity(logicalName: string): Promise<Xrm.Metadata.EntityMetadata> {
    let cached = entityCache.get(logicalName);
    if (!cached) {
      cached = Promise.resolve(getXrm().Utility.getEntityMetadata(logicalName));
      cached.catch(() => entityCache.delete(logicalName));
      entityCache.set(logicalName, cached);
    }
    return cached;
  },

  /** "/entityset(id)" for an @odata.bind value, using the table's real entity set name. */
  async recordPath(logicalName: string, id: string): Promise<string> {
    return bindPath((await this.entity(logicalName)).EntitySetName, id);
  },

  /**
   * Options of a Choice (picklist) or Yes/No (boolean) column, in the column's order, in `language`
   * (default: the signed-in user's Dynamics language). Yes/No columns yield "false" then "true".
   */
  async columnOptions(table: string, column: string, language?: UserLanguage): Promise<ColumnOption[]> {
    const key = `${table}.${column}`;
    let cached = optionsCache.get(key);
    if (!cached) {
      cached = loadColumnOptions(table, column);
      cached.catch(() => optionsCache.delete(key));
      optionsCache.set(key, cached);
    }
    return formatOptions(await cached, activeLanguage(language));
  },

  /**
   * Active records of a table as options (id as value, primary name as label), sorted by
   * name. `filter` adds an OData condition, e.g. "_ownerid_value eq ...".
   */
  async recordOptions(table: string, filter?: string, language?: UserLanguage): Promise<ColumnOption[]> {
    const { PrimaryIdAttribute: idField, PrimaryNameAttribute: nameField } = await this.entity(table);
    const where = ["statecode eq 0", filter].filter(Boolean).join(" and ");
    const unnamed = activeLanguage(language) === "fr" ? "(sans nom)" : "(no name)";
    const result = await getXrm().WebApi.retrieveMultipleRecords(
      table,
      `?$select=${idField},${nameField}&$filter=${where}&$orderby=${nameField} asc`,
    );
    return result.entities.map((record: DataRecord) => ({
      value: textOf(record, idField),
      label: textOf(record, nameField) || unnamed,
    }));
  },

  /** The N:N relationship definition, or null when none has that schema name. */
  async manyToMany(schemaName: string): Promise<ManyToManyRelationship | null> {
    try {
      return await getJson<ManyToManyRelationship>(
        `RelationshipDefinitions(SchemaName='${schemaName}')/Microsoft.Dynamics.CRM.ManyToManyRelationshipMetadata?$select=SchemaName,Entity1LogicalName,Entity2LogicalName,Entity1NavigationPropertyName,Entity2NavigationPropertyName`,
      );
    } catch (error) {
      if (error instanceof WebApiError && error.status === 404) return null;
      throw error;
    }
  },

  /** Clears the caches (tests, or after a metadata change in the same session). */
  clearCache(): void {
    entityCache.clear();
    optionsCache.clear();
  },
};
