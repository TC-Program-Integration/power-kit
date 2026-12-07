/**
 * @file useGrow.ts
 * @description Makes a row of the team grid grow or shrink to its new height instead of jumping, when its number of
 * lanes changes (a change of 1, 2 or 4 weeks, a bar dropped on a busy day, a change taken back). It measures the row
 * after every drawing and, when the lanes changed, plays the height from where it was (the Web Animations API, so no
 * inline styles); the rows below move with it. A change in the middle of a change starts from the height on screen.
 * With motion off, or where the browser has no animations (a test), the row just jumps.
 */

import { type RefObject, useLayoutEffect, useRef } from "react";
import { EASE, exitMs, slideMs } from "../../motion/motion";

/** Returns the ref to put on the row: it animates its height whenever `lanes` changes. */
export function useGrow(lanes: number): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<{ height: number; lanes: number }>(undefined);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const running = typeof element.getAnimations === "function" ? element.getAnimations() : [];
    const measured = element.getBoundingClientRect().height;
    const before = last.current;
    if (!before || before.lanes === lanes) {
      // While a change is playing the measure is a step of it, not the row's height: keep the last real one.
      if (!running.length) last.current = { height: measured, lanes };
      return;
    }
    const from = running.length ? measured : before.height;
    running.forEach((animation) => {
      animation.cancel();
    });
    const height = element.getBoundingClientRect().height;
    last.current = { height, lanes };
    if (from === height || exitMs() === 0 || typeof element.animate !== "function") return;
    element.animate(
      [
        { height: `${from}px`, overflow: "hidden" },
        { height: `${height}px`, overflow: "hidden" },
      ],
      { duration: slideMs(), easing: EASE },
    );
  });
  return ref;
}
