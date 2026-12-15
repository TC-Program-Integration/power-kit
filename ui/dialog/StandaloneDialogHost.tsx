/**
 * @file StandaloneDialogHost.tsx
 * @description Mounts once on a standalone page and renders alert/error dialogs requested by
 * the standalone client's Xrm.Navigation.openAlertDialog and openErrorDialog.
 */

import { useEffect, useState } from "react";
import { standaloneDialogEvent, type StandaloneDialog } from "../../core";
import { useLanguage } from "../i18n/language";
import { Button } from "../save-bar/Button";
import { Modal } from "./Modal";

/** Connects standalone client alert/error dialog requests to the UI kit's Modal. */
export function StandaloneDialogHost() {
  const { language } = useLanguage();
  const [dialog, setDialog] = useState<StandaloneDialog>();

  useEffect(() => {
    let active: StandaloneDialog | undefined;
    /** Accepts the latest standalone dialog request and resolves any previous one. */
    function open(event: Event) {
      event.preventDefault();
      active?.resolve({ confirmed: false });
      active = (event as CustomEvent<StandaloneDialog>).detail;
      setDialog(active);
    }
    document.addEventListener(standaloneDialogEvent, open);
    return () => {
      document.removeEventListener(standaloneDialogEvent, open);
      active?.resolve({ confirmed: false });
    };
  }, []);

  if (!dialog) return null;
  const fallbackTitle = dialog.kind === "error" ? (language === "fr" ? "Erreur" : "Error") : "Notice";
  const close = (confirmed: boolean) => {
    dialog.resolve({ confirmed });
    setDialog(undefined);
  };

  return (
    <Modal
      id="standalone-dialog"
      open
      title={dialog.title ?? fallbackTitle}
      onClose={() => {
        close(false);
      }}
    >
      <p>{dialog.text}</p>
      {dialog.details ? <p>{dialog.details}</p> : null}
      <div className="pp-dialog-actions">
        <Button
          id="standalone-dialog-ok"
          onClick={() => {
            close(true);
          }}
        >
          {dialog.confirmButtonLabel ?? "OK"}
        </Button>
      </div>
    </Modal>
  );
}
