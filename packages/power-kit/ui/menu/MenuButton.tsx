/**
 * @file MenuButton.tsx
 * @description A button that opens a small menu of actions (the ones that are used now and then, so they do not each
 * need a button of their own). An ARIA menu button: the focus goes to the first item when it opens, the arrow keys, Home and
 * End move between the items, Escape closes it and gives the focus back to the button, Tab and a click outside close it, and
 * choosing an item closes it and does what it says.
 */

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import "../tokens.css";
import "./menu.css";

/** One action in the menu. */
export interface MenuItemSpec {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

/** The props of the menu button. */
export interface MenuButtonProps {
  /** The button's name, and the menu's: said by a screen reader and shown as the tooltip. */
  label: string;
  /** What the button shows (it has no words of its own). */
  icon: ReactNode;
  items: readonly MenuItemSpec[];
  /** Prefix of the ids (`<id>` the button, `<id>-menu` the menu). */
  id?: string;
}

/** The menu button and the menu it opens. */
export function MenuButton({ label, icon, items, id = "menu" }: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    root.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const away = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const entries = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const at = entries.indexOf(document.activeElement as HTMLElement);
    const target = {
      ArrowDown: (at + 1) % entries.length,
      ArrowUp: (at - 1 + entries.length) % entries.length,
      Home: 0,
      End: entries.length - 1,
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      entries[target].focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  };

  return (
    <span ref={root} className="pp-menu">
      <button
        ref={button}
        id={id}
        type="button"
        className="pp-button pp-secondary pp-menu-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={label}
        title={label}
        onClick={() => {
          setOpen((was) => !was);
        }}
      >
        {icon}
      </button>
      {open && (
        <div
          id={`${id}-menu`}
          className="pp-menu-list"
          role="menu"
          aria-label={label}
          tabIndex={-1}
          onKeyDown={onKeyDown}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="pp-menu-item"
              onClick={() => {
                close(true);
                item.onSelect();
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
