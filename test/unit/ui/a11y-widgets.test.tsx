/**
 * Expanded axe-core accessibility checks across interactive UI widgets in English and French.
 */
import { render } from "@testing-library/react";
import { afterEach, describe, it } from "vitest";
import {
  ConfirmDialog,
  DateTimeField,
  dateTime,
  FileUploadField,
  fileUpload,
  LanguageProvider,
  LookupField,
  lookupPicker,
  MenuButton,
  Modal,
  MultiSelectField,
  Pagination,
  SettingsDialog,
  SwitchField,
  Tabs,
  ToastRegion,
  toggle,
  type MultiSelectSpec,
} from "@ui";
import type { Language } from "@ui/i18n/strings";
import { expectNoA11yViolations } from "../../helpers/axe";

afterEach(() => {
  document.documentElement.lang = "";
});

const multiSpec: MultiSelectSpec = {
  kind: "multiChoice",
  id: "a11y-tags",
  label: { en: "Tags", fr: "Étiquettes" },
  load: () => Promise.resolve([]),
};

describe.each<Language>(["en", "fr"])("axe-core widgets, %s", (language) => {
  const wrap = (node: React.ReactNode) => <LanguageProvider initial={language}>{node}</LanguageProvider>;

  it("finds no violations in dialogs, tabs, menu, pagination, and toast", async () => {
    const { container } = render(
      wrap(
        <>
          <Tabs
            label="Sections"
            tabs={[
              { id: "a", label: "A", content: <p>Panel A</p> },
              { id: "b", label: "B", content: <p>Panel B</p> },
            ]}
          />
          <MenuButton label="Actions" icon={<span>⋯</span>} items={[{ id: "one", label: "One", onSelect: () => {} }]} />
          <Pagination page={1} pageSize={10} total={25} onPage={() => {}} />
          <ToastRegion
            toasts={[{ id: "t1", kind: "info", message: { en: "Saved", fr: "Enregistré" } }]}
            onDismiss={() => {}}
          />
        </>,
      ),
    );
    await expectNoA11yViolations(container);
  });

  it("finds no violations in Modal, ConfirmDialog, and SettingsDialog", async () => {
    const { container: c1 } = render(
      wrap(
        <Modal open title={{ en: "Details", fr: "Détails" }} onClose={() => {}}>
          <p>Body</p>
        </Modal>,
      ),
    );
    await expectNoA11yViolations(c1);

    const { container: c2 } = render(
      wrap(
        <ConfirmDialog
          open
          title={{ en: "Delete?", fr: "Supprimer ?" }}
          confirmLabel={{ en: "Delete", fr: "Supprimer" }}
          onConfirm={() => {}}
          onCancel={() => {}}
        >
          <p>{language === "fr" ? "Action irréversible." : "Cannot be undone."}</p>
        </ConfirmDialog>,
      ),
    );
    await expectNoA11yViolations(c2);

    const { container: c3 } = render(wrap(<SettingsDialog open onClose={() => {}} />));
    await expectNoA11yViolations(c3);
  });

  it("finds no violations in new form field components", async () => {
    const { container } = render(
      wrap(
        <>
          <DateTimeField
            spec={dateTime({ id: "a11y-dt", label: { en: "Start", fr: "Début" } })}
            value=""
            onChange={() => {}}
          />
          <SwitchField
            spec={toggle({ id: "a11y-sw", label: { en: "Enabled", fr: "Activé" } })}
            value="false"
            onChange={() => {}}
          />
          <MultiSelectField
            spec={multiSpec}
            options={[{ value: "1", label: "One" }]}
            value={["1"]}
            onChange={() => {}}
          />
          <FileUploadField
            spec={fileUpload({ id: "a11y-file", label: { en: "File", fr: "Fichier" } })}
            value=""
            onChange={() => {}}
          />
          <LookupField
            spec={lookupPicker({ id: "a11y-lk", label: { en: "Account", fr: "Compte" }, table: "account" })}
            value=""
            onChange={() => {}}
          />
        </>,
      ),
    );
    await expectNoA11yViolations(container);
  });
});
