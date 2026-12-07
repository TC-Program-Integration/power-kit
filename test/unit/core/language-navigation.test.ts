import { beforeEach, describe, expect, it } from "vitest";
import {
  currentUserLanguage,
  currentUserLanguageId,
  ENGLISH_LANGUAGE_ID,
  FRENCH_LANGUAGE_ID,
  openDialog,
  openPage,
  openRecordDialog,
} from "@core";
import { installMockDataverse, type MockDataverse } from "../../helpers/mockDataverse";

const formFor = (table: string, id: string | null) =>
  ({ data: { entity: { getId: () => id, getEntityName: () => table } } }) as unknown as Xrm.FormContext;

describe("core language and French navigation", () => {
  let dv: MockDataverse;

  beforeEach(() => {
    dv = installMockDataverse();
  });

  it("reads the signed-in user's Dynamics language id and maps 1036 to French", () => {
    expect([currentUserLanguageId(), currentUserLanguage()]).toEqual([ENGLISH_LANGUAGE_ID, "en"]);
    dv = installMockDataverse((data) => {
      data.user.languageId = FRENCH_LANGUAGE_ID;
    });
    expect([currentUserLanguageId(), currentUserLanguage()]).toEqual([FRENCH_LANGUAGE_ID, "fr"]);
  });

  it("resolves bilingual dialog titles and shows French unsaved alerts and errors", async () => {
    dv = installMockDataverse((data) => {
      data.user.languageId = FRENCH_LANGUAGE_ID;
    });
    await openRecordDialog(formFor("account", null), "x_/f/p.html", { title: { en: "Task", fr: "Tâche" } });
    await openRecordDialog(formFor("account", null), "x_/f/p.html", {
      title: "T",
      unsavedMessage: { en: "Save first.", fr: "Sauvegardez d’abord." },
    });
    await openDialog("x_/f/p.html", { title: { en: "Quick task", fr: "Tâche rapide" } });
    expect(dv.writes()[0]).toMatchObject({ payload: { options: { title: "Tâche rapide" } } });

    dv.fail({ navigateTo: "Boom" });
    await openDialog("x_/f/p.html", { title: { en: "Quick task", fr: "Tâche rapide" } });
    await openPage("x_/f/p.html");
    expect(dv.alerts()).toEqual([
      "Enregistrez d’abord l’enregistrement.",
      "Sauvegardez d’abord.",
      "Impossible d’ouvrir Tâche rapide.",
      "Impossible d’ouvrir la page.",
    ]);
  });
});
