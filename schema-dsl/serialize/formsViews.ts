/**
 * @file Forms and views in their dist/schema.json form.
 * @description Written only when serialize() is asked for them (its `formsAndViews` option): the plugin that reads
 * dist/schema.json derives the forms' and views' ids itself, from the project id and the schema name, so none is
 * written here. Both lists are sorted by schema name.
 */
import type { Schema } from "../model/define";
import type { Json, LabelWriter } from "./columns";

const bySchemaName = (a: Json, b: Json) => String(a.schemaName).localeCompare(String(b.schemaName));

/** The `forms` and `views` entries of dist/schema.json. */
export function formsViewsJson(schema: Schema, label: LabelWriter): { forms: Json[]; views: Json[] } {
  const forms = schema.forms.map((f) => ({
    schemaName: f.schemaName,
    table: f.table.logicalName,
    type: f.type,
    display: label(f.display),
    description: label(f.description),
    tabs: f.tabs.map((tab) => ({
      display: label(tab.display),
      sections: tab.sections.map((s) => ({ display: label(s.display), columns: s.columns })),
    })),
  }));
  const views = schema.views.map((v) => ({
    schemaName: v.schemaName,
    table: v.table.logicalName,
    ...(v.queryType !== "public" ? { queryType: v.queryType } : {}),
    display: label(v.display),
    description: label(v.description),
    isDefault: v.isDefault,
    columns: v.columns.map((c) => ({ column: c.column, width: c.width })),
    sortBy: v.sortBy,
    ...(v.filter.length > 0 ? { filter: v.filter } : {}),
  }));
  return { forms: forms.sort(bySchemaName), views: views.sort(bySchemaName) };
}
