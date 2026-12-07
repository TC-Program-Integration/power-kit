/**
 * @file MoreContext.ts
 * @description What the "+N" button of a crowded month day needs from the calendar: how to select an entry listed in
 * the day's details. The calendar provides it; the button reads it.
 */

import { createContext } from "react";

/** The calendar's answers for the button of a crowded day. */
export interface MoreActions {
  /** Selects an entry (the same as clicking its bar); undefined where nothing can be selected. */
  onSelect?: (id: string) => void;
}

/** The actions for the buttons of one calendar; undefined outside a calendar. */
export const MoreContext = createContext<MoreActions | undefined>(undefined);
