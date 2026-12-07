/**
 * @file Tables the schema points to but doesn't own (systemuser, contact, another project's table).
 */
import { logicalName, pluralSetName } from "../core/names";

/** A table used as a lookup target, never created, changed or deleted by the schema. */
export interface ExistingTable {
  readonly kind: "existingTable";
  readonly logicalName: string;
  readonly primaryId: string;
  readonly entitySetName: string;
}

/** Options of an existing table, when its names don't follow the usual pattern. */
export interface ExistingTableOptions {
  /** Default "<logical name>id". */
  readonly primaryId?: string;
  /** Default the English plural of the logical name. Check odd ones with pnpm dv:q. */
  readonly entitySetName?: string;
}

/** A table the schema refers to without owning it. */
export function existingTable(name: string, options: ExistingTableOptions = {}): ExistingTable {
  const logical = logicalName(name);
  return {
    kind: "existingTable",
    logicalName: logical,
    primaryId: options.primaryId ?? `${logical}id`,
    entitySetName: options.entitySetName ?? pluralSetName(logical),
  };
}
