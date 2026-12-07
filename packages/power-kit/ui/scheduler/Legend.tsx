/**
 * @file Legend.tsx
 * @description The legend of the calendar: what each colour stands for, and the pending, travel
 * and flag cues. Every cue is a sample plus words, never colour alone.
 */

import type { LegendItem } from "./types";
import { AirplaneIcon, WarningTriangleIcon } from "../icons/icons";
import { useSchedulerStrings } from "./useSchedulerStrings";
import "../tokens.css";
import "./scheduler.css";
import "./scheduler-events.css";
import "./scheduler-outlook.css";
import "./scheduler-bar.css";

/** The props of the legend. */
export interface LegendProps {
  /** The colours in use and what they stand for (people, statuses or types). */
  items: readonly LegendItem[];
}

/** A list of samples with their meaning, for placing under or beside the calendar. */
export function Legend({ items }: LegendProps) {
  const { text } = useSchedulerStrings();
  return (
    <ul className="pp-sc pp-sc-legend" aria-label={text.legend}>
      {items.map((item) => (
        <li key={item.label}>
          <span className={`pp-sc-swatch pp-sc-${item.colour}`} aria-hidden="true" />
          {item.label}
        </li>
      ))}
      <li>
        <span className="pp-sc-swatch pp-sc-pending pp-sc-neutral" aria-hidden="true" />
        {text.legendPending}
      </li>
      <li>
        <span className="pp-sc-swatch pp-sc-travel pp-sc-neutral" aria-hidden="true">
          <AirplaneIcon />
        </span>
        {text.legendTravel}
      </li>
      <li>
        <span className="pp-sc-flag" aria-hidden="true">
          <WarningTriangleIcon />
        </span>
        {text.legendFlag}
      </li>
    </ul>
  );
}
