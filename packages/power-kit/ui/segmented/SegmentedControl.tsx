/**
 * @file SegmentedControl.tsx
 * @description A row of buttons where exactly one is chosen (a few choices that are all worth seeing at once, such as
 * how to show something): an ARIA radio group, so Left/Right and Up/Down move the choice, Home/End go to the ends, and
 * only the chosen button is a tab stop. Each button can carry an icon next to its words.
 */

import { type KeyboardEvent, type ReactNode, useRef } from "react";
import "../tokens.css";
import "./segmented.css";

/** One choice. */
export interface SegmentSpec<Value extends string> {
  value: Value;
  /** The words; they name the button for a screen reader, and show unless the control is `compact`. */
  label: string;
  icon?: ReactNode;
}

/** The props of the control. */
export interface SegmentedControlProps<Value extends string> {
  /** What is being chosen, read out by screen readers (and shown when `showLabel` is set). */
  label: string;
  value: Value;
  options: readonly SegmentSpec<Value>[];
  onChange: (value: Value) => void;
  /** Shows only the icons (each keeps its words as its accessible name). */
  compact?: boolean;
  /** Writes `label` in front of the buttons. */
  showLabel?: boolean;
  /** Prefix of the ids of the buttons (`<id>-<value>`). */
  id?: string;
}

/** A segmented control: one choice of a few, shown as joined buttons with icons. */
export function SegmentedControl<Value extends string>({
  label,
  value,
  options,
  onChange,
  compact,
  showLabel,
  id = "segmented",
}: SegmentedControlProps<Value>) {
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  const choose = (next: Value) => {
    onChange(next);
    buttons.current[next]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = options.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    choose(options[target].value);
  };

  return (
    <div className="pp-segmented-wrap">
      {showLabel && <span className="pp-segmented-label">{label}</span>}
      <div className="pp-segmented" role="radiogroup" aria-label={label}>
        {options.map((option, index) => (
          <button
            key={option.value}
            ref={(element) => {
              buttons.current[option.value] = element;
            }}
            id={`${id}-${option.value}`}
            type="button"
            role="radio"
            className="pp-segment"
            aria-checked={option.value === value}
            aria-label={compact ? option.label : undefined}
            title={option.label}
            tabIndex={option.value === value ? 0 : -1}
            onClick={() => {
              choose(option.value);
            }}
            onKeyDown={(event) => {
              onKeyDown(event, index);
            }}
          >
            {option.icon}
            {!compact && <span className="pp-segment-label">{option.label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
