/**
 * @file StandaloneLookupHost.tsx
 * @description Mounts once on a standalone page and shows the record picker when the standalone client asks for a lookup.
 */

import { useEffect, useState } from "react";
import { standaloneLookupEvent, type StandaloneLookup } from "../../core";
import { RecordPicker } from "./RecordPicker";

/** Connects the standalone client's lookup requests to the React record picker. */
export function StandaloneLookupHost() {
  const [lookup, setLookup] = useState<StandaloneLookup>();
  useEffect(() => {
    let active: StandaloneLookup | undefined;
    /** Accepts the latest single-record lookup and cancels any previous lookup. */
    function open(event: Event) {
      event.preventDefault();
      active?.resolve([]);
      active = (event as CustomEvent<StandaloneLookup>).detail;
      setLookup(active);
    }
    document.addEventListener(standaloneLookupEvent, open);
    return () => {
      document.removeEventListener(standaloneLookupEvent, open);
      active?.resolve([]);
    };
  }, []);
  return lookup ? (
    <RecordPicker
      key={lookup.table}
      lookup={lookup}
      onClose={(records) => {
        lookup.resolve(records);
        setLookup(undefined);
      }}
    />
  ) : null;
}
