/**
 * @file usePresence.ts
 * @description What lets a thing animate out. A component that is drawn only while it is open disappears the moment it
 * closes, so there is nothing to animate; `usePresence` keeps it drawn for the length of the exit and says when it is
 * leaving (draw `is-closing` then, and let the CSS do the movement). With reduced motion, or where the browser cannot
 * say (a test), the exit takes no time, so nothing waits. `useHold` keeps the last content while it leaves.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { exitMs } from "./motion";

export { exitMs } from "./motion";

/** Whether to draw a thing (`mounted`, from the moment it opens until its exit is over) and whether it is leaving. */
export function usePresence(open: boolean): { mounted: boolean; closing: boolean } {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return undefined;
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, exitMs());
    return () => {
      window.clearTimeout(timer);
    };
  }, [open, mounted]);
  return { mounted, closing: mounted && !open };
}

/** `value` while `live`; after that the last live value, so a panel keeps its content while it leaves. */
export function useHold<T>(value: T, live: boolean): T {
  const [held, setHeld] = useState(value);
  if (live && value !== held) setHeld(value);
  return live ? value : held;
}

/**
 * Runs `done` after the exit time: for a thing that closes itself (a toast), so it can leave before it is removed.
 * `leave` keeps the same identity for as long as the component lives, and `done` can change freely (it is read when the
 * time is up), so a timer that is waiting is never restarted by the parent drawing again.
 */
export function useLeave(done: () => void): { leaving: boolean; leave: () => void } {
  const [leaving, setLeaving] = useState(false);
  const latest = useRef(done);
  useEffect(() => {
    latest.current = done;
  });
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = window.setTimeout(() => {
      latest.current();
    }, exitMs());
    return () => {
      window.clearTimeout(timer);
    };
  }, [leaving]);
  const leave = useCallback(() => {
    setLeaving(true);
  }, []);
  return { leaving, leave };
}
