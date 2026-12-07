/**
 * @file useRestoreFocus.ts
 * @description After a key press moves or resizes a bar the page draws the plan again, perhaps elsewhere, so the focus
 * goes back to the bar that was moved. The caller gives the entry's id to the returned function; the hook focuses its bar once
 * the events change and it exists.
 */

import { useCallback, useEffect, useRef } from "react";

/** A function to call with the id of the entry whose bar must get the focus back after the next change of `events`. */
export function useRestoreFocus(events: readonly unknown[]): (id: string) => void {
  const focusId = useRef<string>(undefined);
  useEffect(() => {
    if (!focusId.current) return;
    const bar = document.querySelector<HTMLElement>(`[data-entry-id="${CSS.escape(focusId.current)}"]`);
    if (bar) {
      bar.focus();
      focusId.current = undefined;
    }
  }, [events]);
  return useCallback((id: string) => {
    focusId.current = id;
  }, []);
}
