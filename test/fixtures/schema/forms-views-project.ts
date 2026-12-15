/**
 * A small schema with forms and views, for the tests of forms and views (test/unit/schema-dsl/forms-views-*.test.ts).
 * Its dist/schema.json form with forms and views switched on is forms-views.json (not part of the contract hash,
 * see test/unit/schema-dsl/contract-hash.test.ts).
 */
import { defineSchema, form, view } from "@schema-dsl";
import { L, testProject, testTable, textColumn } from "../../unit/schema-dsl/helpers";

export const Thing = testTable("tst_Thing", { code: textColumn("tst_Code"), notes: textColumn("tst_Notes") });

export const MainForm = form("tst_ThingMain", {
  table: Thing,
  display: L("Thing", "Chose"),
  description: L("The main form", "Le formulaire principal"),
  tabs: [
    {
      display: L("General", "Général"),
      sections: [
        { display: L("Identity", "Identité"), columns: ["primary", "code"] },
        { display: L("More", "Plus"), columns: ["notes"] },
      ],
    },
  ],
});

export const QuickForm = form("tst_ThingQuick", {
  table: Thing,
  display: L("Quick create", "Création rapide"),
  type: "quickCreate",
  tabs: [{ display: L("General", "Général"), sections: [{ display: L("Name", "Nom"), columns: ["primary"] }] }],
});

export const AllThings = view("tst_AllThings", {
  table: Thing,
  display: L("All things", "Toutes les choses"),
  columns: [{ column: "primary", width: 200 }, "code", "notes"],
  sortBy: [{ column: "code", direction: "desc" }, { column: "primary" }],
  isDefault: true,
});

export const CodedThings = view("tst_CodedThings", {
  table: Thing,
  display: L("Coded things", "Choses codées"),
  description: L("Things with a code", "Choses avec un code"),
  columns: ["primary", "code"],
});

export default defineSchema(testProject(), {
  tables: [Thing],
  forms: [QuickForm, MainForm],
  views: [CodedThings, AllThings],
});
