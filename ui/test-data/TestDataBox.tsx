/**
 * @file TestDataBox.tsx
 * @description A "Fill with test data" button (#fillTestData) in a dashed box, shown only in
 * non-production environments (dev, test, the local preview).
 */

import { isNonProduction } from "../../core";
import { useLanguage, useUiStrings } from "../i18n/language";
import { localize, type Localized } from "../i18n/strings";
import "../tokens.css";
import "./test-data.css";
import { Button } from "../save-bar/Button";

/** The test-data box; renders nothing in production. The label defaults to the kit's text. */
export function TestDataBox({ onFill, label }: { onFill: () => void; label?: Localized }) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  if (!isNonProduction()) return null;
  return (
    <div id="testTools" className="pp-test-tools">
      <Button id="fillTestData" secondary onClick={onFill}>
        {label ? localize(label, language) : strings.fillTestData}
      </Button>
    </div>
  );
}
