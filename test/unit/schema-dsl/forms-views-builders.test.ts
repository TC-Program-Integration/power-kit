import { describe, expect, it } from "vitest";
import { form, view, type ColumnCode } from "@schema-dsl";
import { AllThings, CodedThings, MainForm, QuickForm, Thing } from "../../fixtures/schema/forms-views-project";
import { L } from "./helpers";

describe("form()", () => {
  it("turns code names into the table's logical names and keeps the tabs and sections in order", () => {
    expect(MainForm).toMatchObject({
      kind: "form",
      schemaName: "tst_ThingMain",
      table: Thing,
      type: "main",
      tabs: [
        {
          sections: [{ columns: ["tst_thingname", "tst_code"] }, { columns: ["tst_notes"] }],
        },
      ],
    });
  });

  it("takes the form type, main by default", () => {
    expect(QuickForm.type).toBe("quickCreate");
    expect(MainForm.type).toBe("main");
  });

  it("marks a code the table doesn't have with a question mark, for validate() to report", () => {
    const columns = ["nope" as never];
    const odd = form("tst_Odd", {
      table: Thing,
      display: L("Odd"),
      tabs: [{ display: L("T"), sections: [{ display: L("S"), columns }] }],
    });
    expect(odd.tabs[0].sections[0].columns).toEqual(["?nope"]);
  });

  it("refuses a code the table doesn't have at compile time", () => {
    // @ts-expect-error: "nope" is not a column of the table
    const code: ColumnCode<typeof Thing> = "nope";
    expect(code).toBe("nope");
  });
});

describe("view()", () => {
  it("accepts plain codes and codes with a width, and defaults the sort direction to ascending", () => {
    expect(AllThings.columns).toEqual([
      { column: "tst_thingname", width: 200 },
      { column: "tst_code", width: undefined },
      { column: "tst_notes", width: undefined },
    ]);
    expect(AllThings.sortBy).toEqual([
      { column: "tst_code", direction: "desc" },
      { column: "tst_thingname", direction: "asc" },
    ]);
  });

  it("is not the default view unless asked", () => {
    expect(AllThings.isDefault).toBe(true);
    expect(CodedThings.isDefault).toBe(false);
    expect(CodedThings.sortBy).toEqual([]);
  });

  it("marks a code the table doesn't have with a question mark", () => {
    // @ts-expect-error: "nope" is not a column of the table
    expect(view("tst_Odd", { table: Thing, display: L("Odd"), columns: ["nope"] }).columns[0].column).toBe("?nope");
  });
});
