/**
 * @file ConfirmDialog.tsx
 * @description A modal question with Confirm and Cancel, e.g. before deleting.
 */

import { type ReactNode, useEffect, useRef } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import { usePresence } from "../motion/usePresence";
import { Button } from "../save-bar/Button";
import "../tokens.css";
import "./dialog.css";

/** The props of a confirm dialog. */
export interface ConfirmDialogProps {
  /** Prefix of the ids (`<id>-title`, `<id>-confirm`, `<id>-cancel`); the default is "confirm". */
  id?: string;
  open: boolean;
  title: Localized;
  /** The default is "OK". */
  confirmLabel?: Localized;
  /** The default is the kit's Cancel text. */
  cancelLabel?: Localized;
  /** Draws Confirm in red, for an action that cannot be undone. */
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** The question or explanation. */
  children: ReactNode;
}

/**
 * A modal dialog. While open, the focus starts on Cancel, Tab stays between the two buttons,
 * Escape cancels, and the focus returns to where it was when the dialog closes. Draws nothing when closed.
 */
export function ConfirmDialog({
  id = "confirm",
  open,
  title,
  confirmLabel = "OK",
  cancelLabel,
  danger,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  const { mounted, closing } = usePresence(open);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    cancelButton.current?.focus();
    return () => {
      if (before instanceof HTMLElement) before.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCancel();
      } else if (event.key === "Tab") {
        // Only two controls: keep the focus between them.
        event.preventDefault();
        const next = document.activeElement === cancelButton.current ? confirmButton.current : cancelButton.current;
        next?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onCancel]);

  if (!mounted) return null;

  return (
    <div className={`pp-dialog-backdrop ${closing ? "is-closing" : ""}`}>
      <div className="pp-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} inert={closing}>
        <h2 id={`${id}-title`}>{localize(title, language)}</h2>
        <div className="pp-dialog-body">{children}</div>
        <div className="pp-dialog-actions">
          <Button id={`${id}-cancel`} secondary ref={cancelButton} onClick={onCancel}>
            {cancelLabel ? localize(cancelLabel, language) : strings.cancel}
          </Button>
          <Button id={`${id}-confirm`} danger={danger} ref={confirmButton} onClick={onConfirm}>
            {localize(confirmLabel, language)}
          </Button>
        </div>
      </div>
    </div>
  );
}
