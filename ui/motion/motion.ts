/**
 * @file motion.ts
 * @description How much the page is allowed to move, and for how long things take. The answer is on the page's root
 * element (`data-motion`: full, reduced or off), put there from the user's preferences by preferences/preferences.ts;
 * with nothing there (a test, a page that never set it) it follows the system's "reduce motion" setting. The durations
 * match the tokens in motion.css (`--pp-base`, `--pp-slow`), which the reduced mode shortens in the same way.
 */

/** How much the page moves: everything, the same things quickly with no stagger, or nothing. */
export type MotionMode = "full" | "reduced" | "off";

/** The mode now: what the page's root element says, else the system's choice. */
export function motionMode(): MotionMode {
  const set = document.documentElement.dataset.motion;
  if (typeof window.matchMedia !== "function") return set === "full" || set === "reduced" ? set : "off";
  const systemReduces = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The stylesheets also switch their animations off when the system asks for it, so a thing that waits for an exit
  // would wait for nothing: the system's request wins over "Reduced" here, as it does there.
  if (set === "reduced") return systemReduces ? "off" : "reduced";
  if (set === "full" || set === "off") return set;
  return systemReduces ? "off" : "full";
}

/** The easing of every movement that is made in code (the same curve as `--pp-ease` in motion.css). */
export const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/** Milliseconds for the length of an exit (`--pp-base`) in each mode. */
const BASE: Record<MotionMode, number> = { full: 200, reduced: 120, off: 0 };
/** Milliseconds for the length of a slide (`--pp-slow`) in each mode. */
const SLOW: Record<MotionMode, number> = { full: 300, reduced: 150, off: 0 };

/** How long an exit takes now, in milliseconds: none when motion is off or the browser cannot say. */
export function exitMs(): number {
  return BASE[motionMode()];
}

/** How long a slide takes now, in milliseconds. */
export function slideMs(): number {
  return SLOW[motionMode()];
}
