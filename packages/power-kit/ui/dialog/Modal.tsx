/**
 * @file Modal.tsx
 * @description A modal dialog for content of any kind (a list, a calendar, a form), where ConfirmDialog only asks a
 * question. While open, the focus moves into it and Tab stays among its controls, Escape and a click on the backdrop
 * close it, and the focus goes back to where it was. Draws nothing when closed.
 */

import { type ReactNode, useEffect, useRef } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import { usePresence } from "../motion/usePresence";
import "../tokens.css";
import "./dialog.css";

/** The props of a modal. */
export interface ModalProps {
  /** Prefix of the ids (`<id>-title`); the default is "modal". */
  id?: string;
  open: boolean;
  title: Localized;
  /** The accessible name of the close button; defaults to the kit's Close text in the page's language. */
  closeLabel?: Localized;
  /** Gives the dialog more room, for a table or a list. */
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex="0"]';

/** The visible controls of `root` that Tab can reach, in order. */
function tabStops(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => element.tabIndex >= 0);
}

/** A modal with a title, a close button and any children. The page owns `open` and closes it in `onClose`. */
export function Modal({ id = "modal", open, title, closeLabel, wide, onClose, children }: ModalProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const dialog = useRef<HTMLDivElement>(null);
  const { mounted, closing } = usePresence(open);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const stops = dialog.current ? tabStops(dialog.current) : [];
    // The first control inside the content, not the close button, so a picker starts on its own field.
    (stops.at(1) ?? stops.at(0) ?? dialog.current)?.focus();
    return () => {
      if (before instanceof HTMLElement) before.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "Tab" && dialog.current) {
        const stops = tabStops(dialog.current);
        if (stops.length === 0) {
          event.preventDefault();
          return;
        }
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      role="presentation"
      className={`pp-dialog-backdrop ${closing ? "is-closing" : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialog}
        className={`pp-dialog pp-modal ${wide ? "pp-modal-wide" : ""}`}
        aria-hidden={closing || undefined}
        inert={closing}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
      >
        <div className="pp-modal-head">
          <h2 id={`${id}-title`}>{localize(title, language)}</h2>
          <button
            type="button"
            className="pp-modal-close"
            aria-label={closeLabel ? localize(closeLabel, language) : strings.close}
            onClick={onClose}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
              <path
                d="M3.3 3.3a.7.7 0 0 1 1 0L8 7l3.7-3.7a.7.7 0 1 1 1 1L9 8l3.7 3.7a.7.7 0 1 1-1 1L8 9l-3.7 3.7a.7.7 0 1 1-1-1L7 8 3.3 4.3a.7.7 0 0 1 0-1z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
