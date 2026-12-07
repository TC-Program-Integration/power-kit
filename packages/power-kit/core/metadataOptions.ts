/**
 * @file metadataOptions.ts
 * @description Loads and formats Dataverse Choice, State, Status and Yes/No option metadata in
 * English (1033) or French (1036). Kept separate so Metadata stays compact and caches the raw
 * option definitions once across language switches.
 */

import type { ColumnOption } from "./metadata";
import { ENGLISH_LANGUAGE_ID, FRENCH_LANGUAGE_ID, type UserLanguage } from "./user";
import { getJson } from "./webApi";

/** One option of a choice column as the metadata request returns it. */
export interface OptionMetadata {
  Value: number;
  Label?: {
    UserLocalizedLabel?: { Label: string } | null;
    LocalizedLabels?: { Label?: string; LanguageCode?: number }[];
  };
}

/** Cached raw metadata of a Choice or Yes/No column, formatted on demand for either language. */
export type RawColumnOptions =
  | { kind: "options"; options: OptionMetadata[] }
  | { kind: "boolean"; falseOption?: OptionMetadata; trueOption?: OptionMetadata };

/** Picks the label for `language` (from LocalizedLabels first, then UserLocalizedLabel, then `fallback`). */
function labelOf(option: OptionMetadata | undefined, language: UserLanguage, fallback: string): string {
  const code = language === "fr" ? FRENCH_LANGUAGE_ID : ENGLISH_LANGUAGE_ID;
  const localized = option?.Label?.LocalizedLabels?.find((item) => item.LanguageCode === code)?.Label;
  if (localized !== undefined && localized !== "") return localized;
  const userLabel = option?.Label?.UserLocalizedLabel?.Label;
  return userLabel !== undefined && userLabel !== "" ? userLabel : fallback;
}

/** Formats cached raw column metadata in `language`. */
export function formatOptions(raw: RawColumnOptions, language: UserLanguage): ColumnOption[] {
  if (raw.kind === "boolean") {
    return [
      { value: "false", label: labelOf(raw.falseOption, language, language === "fr" ? "Non" : "No") },
      { value: "true", label: labelOf(raw.trueOption, language, language === "fr" ? "Oui" : "Yes") },
    ];
  }
  return raw.options.map((option) => ({
    value: String(option.Value),
    label: labelOf(option, language, String(option.Value)),
  }));
}

/** Reads a choice or boolean column's raw option metadata (one request per column; the caller caches). */
export async function loadColumnOptions(table: string, column: string): Promise<RawColumnOptions> {
  const attributePath = `EntityDefinitions(LogicalName='${table}')/Attributes(LogicalName='${column}')`;
  const { AttributeType } = await getJson<{ AttributeType: string }>(`${attributePath}?$select=AttributeType`);

  if (AttributeType === "Picklist" || AttributeType === "State" || AttributeType === "Status") {
    const cast = { Picklist: "Picklist", State: "State", Status: "Status" }[AttributeType];
    const response = await getJson<{
      OptionSet?: { Options: OptionMetadata[] } | null;
      GlobalOptionSet?: { Options: OptionMetadata[] } | null;
    }>(
      `${attributePath}/Microsoft.Dynamics.CRM.${cast}AttributeMetadata?$select=LogicalName&$expand=OptionSet($select=Options),GlobalOptionSet($select=Options)`,
    );
    return { kind: "options", options: response.OptionSet?.Options ?? response.GlobalOptionSet?.Options ?? [] };
  }

  if (AttributeType === "Boolean") {
    /** True and false option metadata of a Yes/No column. */
    interface Pair {
      TrueOption: OptionMetadata;
      FalseOption: OptionMetadata;
    }
    const response = await getJson<{ OptionSet?: Pair | null; GlobalOptionSet?: Pair | null }>(
      `${attributePath}/Microsoft.Dynamics.CRM.BooleanAttributeMetadata?$select=LogicalName&$expand=OptionSet($select=TrueOption,FalseOption),GlobalOptionSet($select=TrueOption,FalseOption)`,
    );
    const pair = response.OptionSet ?? response.GlobalOptionSet;
    return { kind: "boolean", falseOption: pair?.FalseOption, trueOption: pair?.TrueOption };
  }

  throw new Error(`Column ${table}.${column} is a ${AttributeType} column, not a Choice or Yes/No column.`);
}
