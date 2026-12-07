/**
 * @file standaloneLookup.ts
 * @description Bridges the standalone client to a React lookup host without importing UI into the core.
 */

/** A lookup request sent to the mounted record picker; the host calls `resolve` with the chosen record. */
export interface StandaloneLookup {
  table: string;
  info: {
    EntitySetName: string;
    PrimaryIdAttribute: string;
    PrimaryNameAttribute: string;
    /** The table's display name in the user's language and in each installed language (LanguageCode is the LCID). */
    DisplayName?: {
      UserLocalizedLabel?: { Label?: string } | null;
      LocalizedLabels?: { Label?: string; LanguageCode?: number }[];
    };
  };
  base: string;
  request: (path: string, init?: RequestInit, pageSize?: number) => Promise<Record<string, unknown>>;
  resolve: (records: Xrm.LookupValue[]) => void;
}

/** The DOM event name that carries a `StandaloneLookup` from the client to the mounted host. */
export const standaloneLookupEvent = "standalone-record-lookup";

/** Requests a lookup from the mounted host, failing clearly when no host is available. */
export function openStandaloneLookup(options: Omit<StandaloneLookup, "resolve">): Promise<Xrm.LookupValue[]> {
  return new Promise((resolve, reject) => {
    const event = new CustomEvent<StandaloneLookup>(standaloneLookupEvent, {
      cancelable: true,
      detail: { ...options, resolve },
    });
    document.dispatchEvent(event);
    if (!event.defaultPrevented) reject(new Error("The record picker is not available. Refresh the page."));
  });
}
