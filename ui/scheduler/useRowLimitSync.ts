/**
 * @file useRowLimitSync.ts
 * @description React Big Calendar works out how many entries fit in a month day only when it mounts and when the window
 * resizes; it never notices that the calendar's own size changed (the page header changed, the dock appeared, a month
 * of five weeks replaced one of six). This hook watches the month's frame and its first week row and, once their
 * size is final, sends the one "resize" event the library listens to. Heights never ease (see scheduler.css), so
 * nothing is measured mid-transition. The re-measure changes the number of entries drawn, not the size of the rows
 * (rows share the height and clip), so it cannot loop. No drawing here.
 */

import { type RefObject, useEffect } from "react";

/** Asks the library to measure again whenever the month's frame or week row changes size. */
export function useRowLimitSync(root: RefObject<HTMLElement | null>, view: string): void {
  useEffect(() => {
    const el = root.current;
    if (!el || view !== "month" || typeof ResizeObserver !== "function") return undefined;
    let frame = 0;
    const measure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    };
    // How many entries fit depends on the height only, so a width that eases (the side list opening) is not a reason to
    // measure on every frame.
    const heights = new Map<Element, number>();
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const height = Math.round(entry.contentRect.height);
        if (heights.get(entry.target) !== height) {
          heights.set(entry.target, height);
          changed = true;
        }
      }
      if (changed) measure();
    });
    let body: Element | null = null;
    let row: Element | null = null;
    const watch = () => {
      const nextBody = el.querySelector(".pp-sc-body");
      const nextRow = el.querySelector(".rbc-month-row");
      // Observing again starts a new notification, so only elements that are new are observed (no loop).
      if (nextBody === body && nextRow === row) return;
      observer.disconnect();
      heights.clear();
      body = nextBody;
      row = nextRow;
      if (body) observer.observe(body);
      if (row) observer.observe(row);
    };
    watch();
    // The rows are replaced when the month changes, so the observer follows them.
    const rows = new MutationObserver(watch);
    rows.observe(el, { childList: true, subtree: true });
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      rows.disconnect();
    };
  }, [root, view]);
}
