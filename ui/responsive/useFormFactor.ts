/**
 * @file useFormFactor.ts
 * @description What kind of screen the page is on, for the few things CSS cannot decide (which panel starts open, which
 * choices are offered). The widths match the CSS breakpoints in `responsive.css`: a web resource runs in an iframe, so
 * the width of its viewport is the width of its pane, whatever the device. Below SHEET_BELOW the side panels are sheets
 * that slide over the page, because a 240px panel, a gap and seven day columns of 44px need about 800px; below
 * COMPACT_BELOW the controls show only their icons. `coarse` is a touch screen (a finger is about 44px, not 32).
 */

import { useSyncExternalStore } from "react";

/** Below this width (CSS px) buttons that show icon + text show icons only (`--pp-bp-compact`). */
export const COMPACT_BELOW = 480;
/** Below this width (CSS px) dialogs become bottom sheets (`--pp-bp-dialog`). */
export const DIALOG_BELOW = 600;
/** Below this width (CSS px) tables switch to stacked row cards (`--pp-bp-table`). */
export const TABLE_BELOW = 720;
/** Below this width (CSS px) side panels are sheets over the page (`--pp-bp-sheet`). */
export const SHEET_BELOW = 800;

/** The kind of screen. */
export interface FormFactor {
  /** Narrower than SHEET_BELOW: a phone, or a narrow pane. */
  narrow: boolean;
  /** Narrower than COMPACT_BELOW: a phone held upright. */
  compact: boolean;
  /** The main pointer is a finger or a pen (no hover, a big target). */
  coarse: boolean;
}

/** The media queries of the form factor, in the order of its flags. */
const queries = [`(max-width: ${SHEET_BELOW - 1}px)`, `(max-width: ${COMPACT_BELOW - 1}px)`, "(pointer: coarse)"];

/** The flags as one string ("101"), so a change is easy to see; "000" where the browser cannot say. */
function snapshot(): string {
  if (typeof window.matchMedia !== "function") return "000";
  return queries.map((query) => (window.matchMedia(query).matches ? "1" : "0")).join("");
}

/** Calls `listener` when the screen changes (it is turned, resized, or a pen is picked up). */
function subscribe(listener: () => void): () => void {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const lists = queries.map((query) => window.matchMedia(query));
  lists.forEach((list) => {
    list.addEventListener("change", listener);
  });
  return () => {
    lists.forEach((list) => {
      list.removeEventListener("change", listener);
    });
  };
}

/** The kind of screen now, kept up to date. */
export function useFormFactor(): FormFactor {
  const now = useSyncExternalStore(subscribe, snapshot, () => "000");
  return { narrow: now.startsWith("1"), compact: now[1] === "1", coarse: now[2] === "1" };
}
