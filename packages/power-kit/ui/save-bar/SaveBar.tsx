/**
 * @file SaveBar.tsx
 * @description The bottom of a form: a status message, an optional "Open the record" button and
 * the Save button. The state comes from useSaveBar.
 */

import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./save-bar.css";
import { Button } from "./Button";
import type { SaveBarController } from "./useSaveBar";

/** The props of the save bar. */
export interface SaveBarProps {
  bar: SaveBarController;
  /** The Save button's text; the default is the kit's Save text. */
  saveLabel?: Localized;
  /** The open button's text; the default is the kit's "Open the record" text. */
  openLabel?: Localized;
}

/** Status (#status), Open the record (#openRecord) and Save (#save). */
export function SaveBar({ bar, saveLabel, openLabel }: SaveBarProps) {
  const strings = useUiStrings();
  const { language } = useLanguage();
  const { open } = bar;
  return (
    <footer className="pp-actions">
      <p id="status" className="pp-status" role="status" data-kind={bar.status.kind}>
        {localize(bar.status.text, language)}
      </p>
      {open ? (
        <Button id="openRecord" secondary onClick={() => void open()}>
          {openLabel ? localize(openLabel, language) : strings.openRecord}
        </Button>
      ) : null}
      <Button id="save" disabled={bar.saveDisabled} onClick={() => void bar.save()}>
        {saveLabel ? localize(saveLabel, language) : strings.save}
      </Button>
    </footer>
  );
}
