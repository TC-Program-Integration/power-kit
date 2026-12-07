/**
 * @file useRemountAfterDrag.ts
 * @description Works around the library leaving its drag preview on screen after an outside drop
 * (it clears the preview only on its next mouse interaction): a new key remounts the calendar when
 * the dragged item goes away.
 */

import { useState } from "react";

/** A key that changes each time `item` goes from set to null; give it to the calendar as its `key`. */
export function useRemountAfterDrag(item: object | null | undefined): number {
  const [previous, setPrevious] = useState(item);
  const [generation, setGeneration] = useState(0);
  if (previous !== item) {
    setPrevious(item);
    if (previous && !item) setGeneration(generation + 1);
  }
  return generation;
}
