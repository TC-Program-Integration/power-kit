import { describe, expect, it } from "vitest";
import { defineSchema, form, view, type Form, type View } from "@schema-dsl";
import schema, { AllThings, CodedThings, MainForm, Thing } from "../../fixtures/schema/forms-views-project";
import { errors, L, testProject, testTable, textColumn } from "./helpers";

/** A column code the table doesn't have: the builders' types refuse it, which forms-views-builders.test.ts checks. */
const nope = "nope" as never;
const tab = <const C extends string>(columns: readonly C[]) => ({
  display: L("T"),
  sections: [{ display: L("S"), columns }],
});
/** The fixture schema with other forms and views. */
const withItems = (forms: Form[], views: View[]) => defineSchema(testProject(), { tables: [Thing], forms, views });
const aForm = (changes: Partial<Form> = {}): Form => ({ ...MainForm, ...changes });
const aView = (changes: Partial<View> = {}): View => ({ ...CodedThings, ...changes });

describe("validate: forms and views", () => {
  it("finds no error in a schema with forms and views", () => {
    expect(errors(schema)).toEqual([]);
  });

  it("refuses a form or view of a table that isn't in the schema", () => {
    const other = testTable("tst_Other", { code: textColumn("tst_Code") });
    const f = form("tst_OtherForm", { table: other, display: L("Other"), tabs: [tab(["code"])] });
    const v = view("tst_OtherView", { table: other, display: L("Other"), columns: ["code"] });
    expect(errors(withItems([f], [v]))).toEqual([
      expect.stringContaining('forms.tst_OtherForm.table: The form belongs to "tst_other"'),
      expect.stringContaining('views.tst_OtherView.table: The view belongs to "tst_other"'),
    ]);
  });

  it("refuses a column the table doesn't have, in a form, a view column and a sort", () => {
    const f = form("tst_BadForm", { table: Thing, display: L("Bad"), tabs: [tab([nope])] });
    const v = view("tst_BadView", {
      table: Thing,
      display: L("Bad"),
      columns: ["primary", nope],
      sortBy: [{ column: nope }],
    });
    const found = errors(withItems([f], [v]));
    expect(found).toHaveLength(3);
    expect(found.every((e) => e.includes('no column with the code name "nope"'))).toBe(true);
  });

  it("refuses a name without the publisher prefix and a name used twice", () => {
    const found = errors(withItems([aForm({ schemaName: "Thing" }), aForm(), aForm()], [aView(), aView()]));
    expect(found).toHaveLength(3);
    expect(found).toEqual(
      expect.arrayContaining([
        expect.stringContaining('The form name "Thing" must start with "tst_"'),
        expect.stringContaining('The form name "tst_ThingMain" is used twice'),
        expect.stringContaining('The view name "tst_CodedThings" is used twice'),
      ]),
    );
  });

  it("refuses an empty form, tab, section and view", () => {
    const found = errors(
      withItems(
        [
          aForm({ tabs: [] }),
          aForm({ schemaName: "tst_B", tabs: [{ display: L("T"), sections: [] }] }),
          aForm({ schemaName: "tst_C", tabs: [{ display: L("T"), sections: [{ display: L("S"), columns: [] }] }] }),
        ],
        [aView({ columns: [] })],
      ),
    );
    expect(found.map((e) => e.split(":")[1].trim())).toEqual([
      "A form needs at least one tab.",
      "A tab needs at least one section.",
      "A section needs at least one column.",
      "A view needs at least one column.",
    ]);
  });

  it("refuses a repeated view column, a width out of range and two default views of a table", () => {
    const found = errors(
      withItems(
        [],
        [
          aView({
            columns: [
              { column: "tst_code", width: 0 },
              { column: "tst_code", width: undefined },
            ],
          }),
          aView({ schemaName: "tst_Second", isDefault: true }),
          AllThings,
        ],
      ),
    );
    expect(found).toHaveLength(3);
    expect(found).toEqual(
      expect.arrayContaining([
        expect.stringContaining('The view column "tst_code" is used twice'),
        expect.stringContaining("The column's width must be a whole number from 1 to 1000"),
        expect.stringContaining('"tst_Second" is already the default view of "tst_thing"'),
      ]),
    );
  });

  it("refuses a text with only one language", () => {
    const found = errors(withItems([aForm({ display: { en: "Thing", fr: " " } })], []));
    expect(found).toEqual(["forms.tst_ThingMain.display: The form's name needs an English and a French text."]);
  });
});
