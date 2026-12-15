/**
 * @file index.ts
 * @description Computes a structured breaking vs non-breaking diff between two Schema versions
 * for PR reviews and CI migration checks.
 */

import type { Column } from "../columns";
import { CHOICE_SET, choiceOptions } from "../model/choices";
import { allColumns } from "../model/collect";
import type { Schema } from "../model/define";
import type { Table } from "../model/table";

export { formatDiff } from "./format";

/** One detected schema change. */
export interface SchemaChange {
  severity: "breaking" | "nonBreaking";
  path: string;
  message: string;
}

/** Structured diff between two Schema definitions. */
export interface SchemaDiff {
  readonly breaking: readonly SchemaChange[];
  readonly nonBreaking: readonly SchemaChange[];
}

/** Reads maxLength from text/memo columns when present. */
function maxLengthOf(column: Column): number | undefined {
  return column.kind === "text" || column.kind === "memo" ? column.maxLength : undefined;
}

/** Compares two tables with the same logicalName. */
function diffTable(before: Table, after: Table, changes: SchemaChange[]): void {
  const path = `tables.${after.logicalName}`;
  if (before.ownership !== after.ownership) {
    changes.push({
      severity: "breaking",
      path,
      message: `Ownership changed from "${before.ownership}" to "${after.ownership}" (cannot change in Dataverse).`,
    });
  }
  const prevCols = new Map(allColumns(before).map((c) => [c.logicalName, c]));
  const nextCols = new Map(allColumns(after).map((c) => [c.logicalName, c]));

  for (const [name, prev] of prevCols) {
    const next = nextCols.get(name);
    if (!next) {
      changes.push({ severity: "breaking", path: `${path}.${name}`, message: `Column "${name}" was removed.` });
      continue;
    }
    if (prev.kind !== next.kind) {
      changes.push({
        severity: "breaking",
        path: `${path}.${name}`,
        message: `Column "${name}" changed kind from "${prev.kind}" to "${next.kind}".`,
      });
      continue;
    }
    const prevMax = maxLengthOf(prev);
    const nextMax = maxLengthOf(next);
    if (prevMax !== undefined && nextMax !== undefined && nextMax !== prevMax) {
      changes.push({
        severity: nextMax < prevMax ? "breaking" : "nonBreaking",
        path: `${path}.${name}`,
        message: `Column "${name}" maxLength changed from ${prevMax} to ${nextMax}.`,
      });
    }
    if (
      (prev.kind === "choice" || prev.kind === "multiChoice") &&
      (next.kind === "choice" || next.kind === "multiChoice")
    ) {
      if (CHOICE_SET in prev.set && CHOICE_SET in next.set) {
        const prevVals = new Set(choiceOptions(prev.set).map((o) => o.value));
        const nextVals = new Set(choiceOptions(next.set).map((o) => o.value));
        for (const v of prevVals) {
          if (!nextVals.has(v)) {
            changes.push({ severity: "breaking", path: `${path}.${name}`, message: `Choice value ${v} was removed.` });
          }
        }
        for (const v of nextVals) {
          if (!prevVals.has(v)) {
            changes.push({ severity: "nonBreaking", path: `${path}.${name}`, message: `Choice value ${v} was added.` });
          }
        }
      }
    }
  }
  for (const name of nextCols.keys()) {
    if (!prevCols.has(name)) {
      changes.push({ severity: "nonBreaking", path: `${path}.${name}`, message: `Column "${name}" was added.` });
    }
  }
}

/** Compares two Schema versions and categorizes changes into breaking and non-breaking lists. */
export function diffSchemas(before: Schema, after: Schema): SchemaDiff {
  const changes: SchemaChange[] = [];
  const prevTables = new Map(before.tables.map((t) => [t.logicalName, t]));
  const nextTables = new Map(after.tables.map((t) => [t.logicalName, t]));

  for (const [name, prev] of prevTables) {
    const next = nextTables.get(name);
    if (!next) {
      changes.push({ severity: "breaking", path: `tables.${name}`, message: `Table "${name}" was removed.` });
    } else {
      diffTable(prev, next, changes);
    }
  }
  for (const name of nextTables.keys()) {
    if (!prevTables.has(name)) {
      changes.push({ severity: "nonBreaking", path: `tables.${name}`, message: `Table "${name}" was added.` });
    }
  }

  const prevViews = new Set(before.views.map((v) => v.schemaName));
  const nextViews = new Set(after.views.map((v) => v.schemaName));
  for (const v of prevViews) {
    if (!nextViews.has(v))
      changes.push({ severity: "nonBreaking", path: `views.${v}`, message: `View "${v}" was removed.` });
  }
  for (const v of nextViews) {
    if (!prevViews.has(v))
      changes.push({ severity: "nonBreaking", path: `views.${v}`, message: `View "${v}" was added.` });
  }

  return {
    breaking: changes.filter((c) => c.severity === "breaking"),
    nonBreaking: changes.filter((c) => c.severity === "nonBreaking"),
  };
}
