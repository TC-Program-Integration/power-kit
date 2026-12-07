/**
 * @file useDragRowTop.ts
 * @description While a bar is dragged or resized the library draws a live copy of it in a row laid over the top of the
 * week row, so the copy jumps to the first line whatever line the bar was on. This keeps the copy on the bar's own
 * line: when a press starts on a bar, its distance from the top of its row is stored in the `--pp-sc-drag-top`
 * custom property, which scheduler-dnd.css uses to place the copy.
 */

import { type RefObject, useEffect } from "react";

/** Stores, on `root`, how far below the top of its week row the pressed bar is. */
export function useDragRowTop(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    const onPress = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const bar = event.target.closest(".rbc-event");
      const body = bar?.closest(".rbc-addons-dnd-row-body");
      if (!bar || !body) return;
      const top = bar.getBoundingClientRect().top - body.getBoundingClientRect().top;
      element.style.setProperty("--pp-sc-drag-top", `${Math.max(0, Math.round(top))}px`);
    };
    element.addEventListener("pointerdown", onPress, true);
    return () => {
      element.removeEventListener("pointerdown", onPress, true);
    };
  }, [root]);
}
