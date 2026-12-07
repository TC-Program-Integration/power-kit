/**
 * @file SettingsDialog.tsx
 * @description The settings of the page: the language, the theme, and the accessibility choices (how much the page
 * moves, the contrast, the keyboard focus). Each is a segmented control that applies at once and is remembered in the
 * browser; "Match system" follows the operating system. Opened from SettingsButton.
 */

import { useLanguage } from "../i18n/language";
import type { Language } from "../i18n/strings";
import { Modal } from "../dialog/Modal";
import { Button } from "../save-bar/Button";
import { SegmentedControl, type SegmentSpec } from "../segmented/SegmentedControl";
import {
  type ContrastChoice,
  type MotionChoice,
  resetPreferences,
  setPreferences,
  type ThemeChoice,
  usePreferences,
} from "./preferences";
import { usePreferenceStrings } from "./strings";
import "./settings.css";

/** The options of a choice from the words for each value, in the order given. */
function options<Value extends string>(values: readonly Value[], words: Record<Value, string>): SegmentSpec<Value>[] {
  return values.map((value) => ({ value, label: words[value] }));
}

/** The props of the dialog. */
export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

/** The settings dialog. */
export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const t = usePreferenceStrings();
  const { language, setLanguage } = useLanguage();
  const preferences = usePreferences();
  return (
    <Modal id="settings" open={open} title={t.title} closeLabel={t.close} onClose={onClose}>
      <div className="pp-settings">
        <section className="pp-settings-group">
          <h3>{t.language}</h3>
          <SegmentedControl
            id="settingsLanguage"
            label={t.language}
            value={language}
            options={options<Language>(["en", "fr"], t.languages)}
            onChange={setLanguage}
          />
        </section>
        <section className="pp-settings-group">
          <h3>{t.theme}</h3>
          <SegmentedControl<ThemeChoice>
            id="settingsTheme"
            label={t.theme}
            value={preferences.theme}
            options={options(["system", "light", "dark"], t.themes)}
            onChange={(theme) => {
              setPreferences({ theme });
            }}
          />
        </section>
        <section className="pp-settings-group">
          <h3>{t.accessibility}</h3>
          <div className="pp-settings-field">
            <SegmentedControl<MotionChoice>
              id="settingsMotion"
              label={t.motion}
              showLabel
              value={preferences.motion}
              options={options(["system", "reduced", "off"], t.motions)}
              onChange={(motion) => {
                setPreferences({ motion });
              }}
            />
            <p className="pp-settings-help">{t.motionHelp}</p>
          </div>
          <div className="pp-settings-field">
            <SegmentedControl<ContrastChoice>
              id="settingsContrast"
              label={t.contrast}
              showLabel
              value={preferences.contrast}
              options={options(["system", "standard", "high"], t.contrasts)}
              onChange={(contrast) => {
                setPreferences({ contrast });
              }}
            />
          </div>
          <div className="pp-settings-field">
            <label className="pp-settings-check">
              <input
                type="checkbox"
                checked={preferences.strongFocus}
                onChange={(event) => {
                  setPreferences({ strongFocus: event.target.checked });
                }}
              />
              <span>
                {t.focus}: {t.focusStrong}
              </span>
            </label>
            <p className="pp-settings-help">{t.focusHelp}</p>
          </div>
        </section>
        <div className="pp-dialog-actions">
          <Button id="resetSettings" secondary onClick={resetPreferences}>
            {t.reset}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
