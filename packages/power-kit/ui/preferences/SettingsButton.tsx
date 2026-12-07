/**
 * @file SettingsButton.tsx
 * @description The gear button that opens the settings dialog. It goes in the title row of a page (the page's
 * `titleActions`). It is hidden when printing.
 */

import { useState } from "react";
import { SettingsIcon } from "../icons/icons-more";
import { SettingsDialog } from "./SettingsDialog";
import { usePreferenceStrings } from "./strings";
import "./settings.css";

/** An icon button with the settings dialog it opens. */
export function SettingsButton() {
  const t = usePreferenceStrings();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        id="openSettings"
        type="button"
        className="pp-button pp-secondary pp-settings-button"
        aria-haspopup="dialog"
        aria-label={t.open}
        title={t.open}
        onClick={() => {
          setOpen(true);
        }}
      >
        <SettingsIcon />
      </button>
      <SettingsDialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
      />
    </>
  );
}
