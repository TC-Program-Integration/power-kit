/**
 * @file useSlide.ts
 * @description Makes a bar of the team grid slide to its new place (and grow or shrink to its new length) when the
 * plan changes it, instead of jumping: a drop, a resize, a change taken back. It measures the bar after every drawing,
 * and when its column, span or lane changed it plays the move from where it was (the Web Animations API, so no inline
 * styles). Positions are taken from the bar's own container, so scrolling and resizing the window are not moves. With
 * reduced motion, or where the browser has no animations (a test), the bar just jumps.
 */

import { type RefObject, useLayoutEffect, useRef } from "react";
import { EASE, exitMs, slideMs } from "../../motion/motion";

/** A bar's place in its container. */
interface Place {
  left: number;
  top: number;
  width: number;
}

/** Slides the element of `ref` from its old place to its new one whenever `signature` (its column, span and lane) changes. */
export function useSlide(ref: RefObject<HTMLElement | null>, signature: string): void {
  const last = useRef<{ place: Place; signature: string }>(undefined);
  useLayoutEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const running = typeof element.getAnimations === "function" ? element.getAnimations() : [];
    const box = parent.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const currentPlace = { left: rect.left - box.left, top: rect.top - box.top, width: rect.width };
    const before = last.current;
    if (!before || before.signature === signature || exitMs() === 0 || typeof element.animate !== "function") {
      if (!running.length) last.current = { place: currentPlace, signature };
      return;
    }
    const from = running.length ? currentPlace : before.place;
    running.forEach((animation) => {
      animation.cancel();
    });
    const finalRect = element.getBoundingClientRect();
    const place = { left: finalRect.left - box.left, top: finalRect.top - box.top, width: finalRect.width };
    last.current = { place, signature };
    if (from.left === place.left && from.top === place.top && from.width === place.width) return;
    element.animate(
      [
        {
          transform: `translate(${from.left - place.left}px, ${from.top - place.top}px)`,
          width: `${from.width}px`,
        },
        { transform: "translate(0px, 0px)", width: `${place.width}px` },
      ],
      { duration: slideMs(), easing: EASE },
    );
  });
}
