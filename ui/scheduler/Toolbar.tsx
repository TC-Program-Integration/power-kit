/**
 * @file Toolbar.tsx
 * @description The calendar's toolbar: previous, next, Today, the range as text, and the
 * month / week / day switch (the kit's Button and Tabs).
 */

import { Button } from "../save-bar/Button";
import { Tabs } from "../tabs/Tabs";
import type { SchedulerView } from "./types";
import { useSchedulerStrings } from "./useSchedulerStrings";
import "../tokens.css";
import "./scheduler-bar.css";

/** The props of the toolbar. */
export interface ToolbarProps {
  /** The range as text, e.g. "November 2026". */
  label: string;
  view: SchedulerView;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: SchedulerView) => void;
}

/** The views in switch order. */
const views: readonly SchedulerView[] = ["month", "week", "day"];

/**
 * Navigation buttons, the range text (a polite live region so a screen reader hears the new
 * range) and the view switch. The Tabs component keeps its own selected tab, so it starts on
 * `view`; change the view through the switch, or remount the toolbar with a new key.
 */
export function Toolbar({ label, view, onPrevious, onNext, onToday, onViewChange }: ToolbarProps) {
  const { text } = useSchedulerStrings();
  const tabs = views.map((id) => ({ id: `pp-sc-view-${id}`, label: text[id], content: null }));
  return (
    <div className="pp-sc-toolbar" role="group" aria-label={text.toolbar}>
      <div className="pp-sc-nav">
        <Button id="pp-sc-today" secondary onClick={onToday}>
          {text.today}
        </Button>
        <Button id="pp-sc-previous" secondary onClick={onPrevious}>
          {text.previous}
        </Button>
        <Button id="pp-sc-next" secondary onClick={onNext}>
          {text.next}
        </Button>
      </div>
      <h2 className="pp-sc-range" aria-live="polite">
        {label}
      </h2>
      <Tabs
        label={text.views}
        tabs={tabs}
        initial={`pp-sc-view-${view}`}
        onChange={(id) => {
          onViewChange(id.replace("pp-sc-view-", "") as SchedulerView);
        }}
      />
    </div>
  );
}
