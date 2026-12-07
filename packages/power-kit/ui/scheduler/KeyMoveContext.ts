/**
 * @file KeyMoveContext.ts
 * @description How a bar tells the calendar that a key was pressed on it. The calendar provides the handler; the bar
 * calls it and, when it answers true, the key was a move and the bar stops the browser's own use of it (scrolling).
 */

import { createContext } from "react";
import type { SchedulerEvent } from "./types";

/** Handles a key pressed on an entry's bar; true when it was a move or resize. */
export type KeyMoveHandler = (entry: SchedulerEvent, key: string, shift: boolean) => boolean;

/** The handler for the bars of one calendar; undefined where the calendar cannot be changed. */
export const KeyMoveContext = createContext<KeyMoveHandler | undefined>(undefined);
