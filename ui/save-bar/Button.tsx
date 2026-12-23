/**
 * @file Button.tsx
 * @description Action button supporting visual variants, icons, icon-only accessible labels, and inline busy state.
 */

import type { ReactNode, Ref } from "react";
import "../tokens.css";
import "./button.css";
import "./button-variants.css";

/** Visual style of a Button. */
export type ButtonVariant = "primary" | "secondary" | "danger" | "link" | "subtle";

/** The props of a button. */
export interface ButtonProps {
  /** Optional element id (when provided, browser tests find it by `#<id>`). */
  id?: string;
  /** Visual variant; defaults to "primary" (or inferred from `secondary` / `danger` aliases). */
  variant?: ButtonVariant;
  /** Outlined look; alias for `variant="secondary"` (combinable with `danger`). */
  secondary?: boolean;
  /** Destructive red look; alias for `variant="danger"`. */
  danger?: boolean;
  /** Optional decorative icon rendered before the label (`aria-hidden="true"`). */
  icon?: ReactNode;
  /** When true, hides the label visually while keeping it as `aria-label`, `title`, and screen-reader text. */
  iconOnly?: boolean;
  /** Shows an inline spinner, sets `aria-busy`, disables interaction, and preserves button width. */
  busy?: boolean;
  disabled?: boolean;
  /** Button behaviour; defaults to "button". */
  type?: "button" | "submit";
  /** Optional extra CSS class names. */
  className?: string;
  onClick?: () => void;
  /** Gives access to the DOM button, e.g. to move the focus to it. */
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/** An accessible button with variants (`primary`, `secondary`, `danger`, `link`, `subtle`), icons, and busy state. */
export function Button({
  id,
  variant,
  secondary,
  danger,
  icon,
  iconOnly,
  busy,
  disabled,
  type = "button",
  className: extraClassName,
  onClick,
  ref,
  children,
}: ButtonProps) {
  const resolvedVariant: ButtonVariant = variant ?? (danger ? "danger" : secondary ? "secondary" : "primary");
  const className = [
    "pp-button",
    resolvedVariant !== "primary" && `pp-${resolvedVariant}`,
    secondary && resolvedVariant !== "secondary" && "pp-secondary",
    danger && resolvedVariant !== "danger" && "pp-danger",
    iconOnly && "pp-icon-only",
    busy && "pp-busy",
    extraClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const textLabel = typeof children === "string" ? children : undefined;
  return (
    <button
      ref={ref}
      id={id}
      type={type}
      className={className}
      disabled={Boolean(disabled) || Boolean(busy)}
      aria-busy={busy ? true : undefined}
      aria-label={iconOnly && textLabel ? textLabel : undefined}
      title={iconOnly && textLabel ? textLabel : undefined}
      onClick={onClick}
    >
      <span className="pp-button-content">
        {icon !== undefined && (
          <span className="pp-button-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={iconOnly ? "pp-sr-only" : "pp-button-label"}>{children}</span>
      </span>
      {busy && <span className="pp-button-spinner" aria-hidden="true" />}
    </button>
  );
}
