/**
 * @file Tabs.tsx
 * @description Tabs that show one panel at a time, with the keyboard behaviour of an ARIA tab list.
 */

import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import "../tokens.css";
import "./tabs.css";

/** One tab and its panel. */
export interface TabSpec {
  /** Unique within the tabs; used in the element ids (`<id>-tab`, `<id>-panel`). */
  id: string;
  label: string;
  content: ReactNode;
}

/** The props of the tabs. */
export interface TabsProps {
  /** What the tabs are, read out by screen readers. */
  label: string;
  tabs: readonly TabSpec[];
  /** The id of the tab shown first; the default is the first tab. */
  initial?: string;
  onChange?: (id: string) => void;
}

/**
 * Tab list and panels. Left/Right/Home/End move between tabs. Every panel stays mounted (the
 * others are hidden), so what the user typed in one is still there when they come back.
 */
export function Tabs({ label, tabs, initial, onChange }: TabsProps) {
  const [selected, setSelected] = useState(initial ?? tabs[0]?.id);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: string) => {
    setSelected(id);
    buttons.current[id]?.focus();
    onChange?.(id);
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(tabs[target].id);
  };

  return (
    <div className="pp-tabs">
      <div className="pp-tab-list" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[tab.id] = element;
            }}
            id={`${tab.id}-tab`}
            type="button"
            role="tab"
            className="pp-tab"
            aria-selected={tab.id === selected}
            aria-controls={`${tab.id}-panel`}
            tabIndex={tab.id === selected ? 0 : -1}
            onClick={() => {
              select(tab.id);
            }}
            onKeyDown={(event) => {
              onKeyDown(event, index);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`${tab.id}-panel`}
          role="tabpanel"
          aria-labelledby={`${tab.id}-tab`}
          hidden={tab.id !== selected}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
