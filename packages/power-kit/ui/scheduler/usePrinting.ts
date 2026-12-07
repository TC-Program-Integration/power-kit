/**
 * @file usePrinting.ts
 * @description Whether the page is being printed. A printed month shows every entry of every day (paper cannot scroll
 * or click), so it may grow taller than the window; on screen the month always fits the window. No drawing here.
 */

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

/** True between the browser's "beforeprint" and "afterprint" events. */
export function usePrinting(): boolean {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => {
      flushSync(() => {
        setPrinting(true);
      });
    };
    const after = () => {
      setPrinting(false);
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return printing;
}
