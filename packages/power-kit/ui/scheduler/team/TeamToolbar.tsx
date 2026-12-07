/**
 * @file TeamToolbar.tsx
 * @description The team grid's navigation: Previous, Next, Today, the range as text (a polite live region), and how
 * many weeks to show. Controlled: it only calls back.
 */

import { Button } from "../../save-bar/Button";
import type { SchedulerStrings } from "../strings";
import "../../tokens.css";
import "../scheduler-bar.css";

/** The props of the team toolbar. */
export interface TeamToolbarProps {
  text: SchedulerStrings;
  /** The range as text, e.g. "Nov 1 - 14, 2026". */
  label: string;
  weeks: number;
  /** The numbers of weeks the user can choose. */
  choices: readonly number[];
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onWeeks: (weeks: number) => void;
}

/** The navigation row above the grid. */
export function TeamToolbar({ text, label, weeks, choices, onPrevious, onNext, onToday, onWeeks }: TeamToolbarProps) {
  return (
    <div className="pp-sc-toolbar" role="toolbar" aria-label={text.toolbar}>
      <div className="pp-sc-nav">
        <Button id="pp-tg-today" secondary onClick={onToday}>
          {text.today}
        </Button>
        <Button id="pp-tg-previous" secondary onClick={onPrevious}>
          {text.previous}
        </Button>
        <Button id="pp-tg-next" secondary onClick={onNext}>
          {text.next}
        </Button>
        <h2 className="pp-sc-range" aria-live="polite">
          {label}
        </h2>
      </div>
      <label className="pp-tg-weeks">
        {text.team.weeks}
        <select
          value={weeks}
          onChange={(event) => {
            onWeeks(Number(event.target.value));
          }}
        >
          {choices.map((count) => (
            <option key={count} value={count}>
              {text.team.weekCount(count)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
