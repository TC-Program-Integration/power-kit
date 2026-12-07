/**
 * @file Button.tsx
 * @description The button used by the save bar, the test-data box, the pager and dialogs.
 */

import type { ReactNode, Ref } from "react";
import "../tokens.css";
import "./button.css";

/** The props of a button. */
export interface ButtonProps {
  id: string;
  /** The outlined look. */
  secondary?: boolean;
  /** The red look, for an action that cannot be undone. */
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
  /** Gives access to the DOM button, e.g. to move the focus to it. */
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/** A button with an id (browser tests find it by `#<id>`). */
export function Button({ id, secondary, danger, disabled, onClick, ref, children }: ButtonProps) {
  const className = ["pp-button", secondary && "pp-secondary", danger && "pp-danger"].filter(Boolean).join(" ");
  return (
    <button ref={ref} id={id} type="button" className={className} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
