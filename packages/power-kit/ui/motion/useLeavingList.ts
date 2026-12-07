/**
 * @file useLeavingList.ts
 * @description Lets an item that is removed from a list leave with an animation. The list is drawn from the items as
 * they are now, so a removed item is gone at once; this keeps it drawn, in the place it had, for the length of the exit
 * and says that it is leaving (draw `is-leaving` then; the CSS does the movement). With reduced motion, or where the
 * browser cannot say (a test), nothing is kept. Items that come back before their exit is over simply stay.
 */

import { useEffect, useState } from "react";
import { exitMs } from "./usePresence";

/** An item of the list, and whether it is on its way out. */
export interface ListEntry<Item> {
  item: Item;
  leaving: boolean;
}

/** What is remembered between renders: the items as they were, and the ones that are leaving. */
interface Memory<Item> {
  signature: string;
  scope?: string;
  items: readonly Item[];
  leaving: { item: Item; index: number }[];
}

/** The items to draw: the current ones, with the removed ones kept (leaving) in their old places until they are gone. */
export function useLeavingList<Item>(
  items: readonly Item[],
  keyOf: (item: Item) => string,
  scope?: string,
): ListEntry<Item>[] {
  const signature = items.map(keyOf).join("\u0000");
  const [memory, setMemory] = useState<Memory<Item>>({ signature, scope, items, leaving: [] });

  if (memory.scope !== scope) {
    setMemory({ signature, scope, items, leaving: [] });
  } else if (memory.signature !== signature) {
    const keys = new Set(items.map(keyOf));
    const gone =
      exitMs() === 0 ? [] : memory.items.flatMap((item, index) => (keys.has(keyOf(item)) ? [] : [{ item, index }]));
    const kept = memory.leaving.filter((entry) => !keys.has(keyOf(entry.item)));
    setMemory({ signature, scope, items, leaving: [...kept, ...gone] });
  }

  const waiting = memory.leaving.length > 0;
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = window.setTimeout(() => {
      setMemory((now) => ({ ...now, leaving: [] }));
    }, exitMs());
    return () => {
      window.clearTimeout(timer);
    };
  }, [waiting, memory.signature]);

  const entries: ListEntry<Item>[] = items.map((item) => ({ item, leaving: false }));
  const current = new Set(items.map(keyOf));
  for (const { item, index } of [...memory.leaving].sort((a, b) => a.index - b.index)) {
    if (current.has(keyOf(item))) continue;
    entries.splice(Math.min(index, entries.length), 0, { item, leaving: true });
  }
  return entries;
}
