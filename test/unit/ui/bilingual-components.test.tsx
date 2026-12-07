import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BacklogList,
  choice,
  ConfirmDialog,
  countBy,
  DataTable,
  Field,
  FormContext,
  LanguageProvider,
  LanguageSwitch,
  Modal,
  Page,
  requiredError,
  Section,
  sortRows,
  sumBy,
  TestDataBox,
  text,
} from "@ui";
import { schedulerStrings } from "@ui/scheduler/strings";
import { installMockDataverse } from "../../helpers/mockDataverse";

describe("bilingual UI kit components", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "";
  });

  it("renders Modal default French close label and ConfirmDialog bilingual labels", () => {
    render(
      <LanguageProvider initial="fr">
        <Modal open title={{ en: "Details", fr: "Détails" }} onClose={vi.fn()}>
          <p>Contenu</p>
        </Modal>
        <ConfirmDialog
          open
          title={{ en: "Delete?", fr: "Supprimer ?" }}
          confirmLabel={{ en: "Delete", fr: "Supprimer" }}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        >
          Irréversible.
        </ConfirmDialog>
      </LanguageProvider>,
    );
    expect(screen.getByRole("dialog", { name: "Détails" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Fermer" })).toBeVisible();
    expect(screen.getByRole("dialog", { name: "Supprimer ?" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Annuler" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Supprimer" })).toBeVisible();
  });

  it("switches bilingual fields, extraOptions, TestDataBox, Page and Section live", () => {
    installMockDataverse();
    const specs = {
      subject: text({
        id: "subject",
        label: { en: "Subject", fr: "Sujet" },
        hint: { en: "Short title", fr: "Titre court" },
        placeholder: { en: "Type here", fr: "Écrire ici" },
        required: true,
      }),
      priority: choice({
        id: "priority",
        label: { en: "Priority", fr: "Priorité" },
        table: "task",
        column: "prioritycode",
        extraOptions: [{ value: "", label: { en: "Select", fr: "Sélectionner" } }],
      }),
    };
    render(
      <LanguageProvider initial="en">
        <FormContext.Provider
          value={{
            specs,
            values: { subject: "", priority: "" },
            errors: { subject: requiredError(specs.subject) },
            options: { priority: [{ value: "0", label: "Basse" }] },
            locked: {},
            isVisible: () => true,
            change: vi.fn(),
          }}
        >
          <Page title={{ en: "New task", fr: "Nouvelle tâche" }} titleActions={<LanguageSwitch />}>
            <TestDataBox onFill={vi.fn()} />
            <Section title={{ en: "Details", fr: "Détails" }}>
              <Field name="subject" />
              <Field name="priority" />
            </Section>
          </Page>
        </FormContext.Provider>
      </LanguageProvider>,
    );
    expect(screen.getByRole("heading", { name: "New task" })).toBeVisible();
    expect(screen.getByText("Enter subject.")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Français" }));

    expect(screen.getByRole("heading", { name: "Nouvelle tâche" })).toBeVisible();
    expect(screen.getByRole("group", { name: "Détails" })).toBeVisible();
    expect(screen.getByLabelText(/Sujet/)).toHaveAttribute("placeholder", "Écrire ici");
    expect(screen.getByText("Titre court")).toBeVisible();
    expect(screen.getByText("Veuillez remplir le champ « Sujet ».")).toBeVisible();
    expect(screen.getByRole("option", { name: "Sélectionner" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Remplir avec des données d’essai" })).toBeVisible();
  });

  it("uses French day unit and singular/plural strings in scheduler and locale sorting in DataTable", () => {
    render(
      <LanguageProvider initial="fr">
        <BacklogList
          label="En attente"
          items={[{ id: "1", title: "Audit", days: 3 }]}
          onDragStart={vi.fn()}
          onDragEnd={vi.fn()}
        />
        <DataTable
          caption="Noms"
          columns={[{ key: "name", header: "Nom", sortValue: (r) => r.name }]}
          rows={[
            { id: "1", name: "Élan" },
            { id: "2", name: "Ecole" },
          ]}
          rowKey={(r) => r.id}
        />
      </LanguageProvider>,
    );
    expect(screen.getByText("Audit (3 j)")).toBeVisible();
    expect(schedulerStrings.fr.detailsLabel(1, "10 mai")).toBe("Afficher l'autre entrée du 10 mai");
    expect(schedulerStrings.fr.detailsLabel(2, "10 mai")).toBe("Afficher les 2 autres entrées du 10 mai");
    expect(schedulerStrings.fr.team.booked(1, 5)).toBe("1 jour sur 5 réservé");
    expect(schedulerStrings.fr.team.booked(2, 5)).toBe("2 jours sur 5 réservés");
    expect(sortRows(["ébène", "eaux"], (s) => s, "asc", "fr-CA")).toEqual(["eaux", "ébène"]);
    expect(countBy([{ team: "" }], "team", "(vide)")).toEqual({ labels: ["(vide)"], data: [1] });
    expect(sumBy([{ team: null, hours: 4 }], "team", (r) => r.hours, "(aucune)")).toEqual({
      labels: ["(aucune)"],
      data: [4],
    });
  });
});
