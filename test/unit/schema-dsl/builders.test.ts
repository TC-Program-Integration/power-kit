import { describe, expect, it } from "vitest";
import {
  bigNumber,
  CHOICE_SET,
  customer,
  date,
  decimal,
  existingChoice,
  existingTable,
  file,
  float,
  globalChoice,
  image,
  localChoice,
  lookup,
  manyToMany,
  memo,
  money,
  statusReasons,
  text,
  wholeNumber,
  yesNo,
} from "@schema-dsl";
import { L, named, testProject, testTable, textColumn } from "./helpers";

const project = testProject();

describe("schema builders", () => {
  it("derives the logical name and the defaults of a column", () => {
    const column = text("tst_DueNote", named("Due note"));
    expect(column).toMatchObject({
      logicalName: "tst_duenote",
      required: "none",
      audit: true,
      searchable: true,
      maxLength: 100,
      format: "text",
    });
    expect(memo("tst_M", named("M")).maxLength).toBe(2000);
  });

  it("gives number columns their default precision", () => {
    expect(decimalPrecision()).toEqual([2, 2, 2, undefined, undefined]);
    expect(wholeNumber("tst_W", { ...named("W"), min: 1, max: 5 })).toMatchObject({ min: 1, max: 5 });
  });

  it("fills yes/no labels, date formats and file sizes", () => {
    expect(yesNo("tst_Y", named("Y"))).toMatchObject({ yes: { en: "Yes", fr: "Oui" }, default: false });
    expect(date("tst_D", named("D"))).toMatchObject({ behavior: "dateOnly", format: "date" });
    expect(date("tst_D", { ...named("D"), behavior: "userLocal" }).format).toBe("dateTime");
    expect(date("tst_D", { ...named("D"), behavior: "dateOnly", format: "dateTime" }).format).toBe("date");
    expect(file("tst_F", named("F")).maxSizeKb).toBe(32_768);
    expect(image("tst_I", named("I"))).toMatchObject({ maxSizeKb: 10_240, primary: false });
  });

  it("makes file and image columns unsearchable by default, and keeps the others searchable", () => {
    expect(file("tst_F", named("F")).searchable).toBe(false);
    expect(image("tst_I", named("I")).searchable).toBe(false);
    expect(file("tst_F", { ...named("F"), searchable: false }).searchable).toBe(false);
    expect(text("tst_T", named("T")).searchable).toBe(true);
    expect(memo("tst_M", named("M")).searchable).toBe(true);
    expect(yesNo("tst_Y", named("Y")).searchable).toBe(true);
    expect(date("tst_D", named("D")).searchable).toBe(true);
    expect(wholeNumber("tst_W", named("W")).searchable).toBe(true);
    expect(lookup("tst_OwnerUserId", { ...named("Owner"), target: "systemuser" }).searchable).toBe(true);
  });

  it("numbers options with the prefix, or as written", () => {
    const set = globalChoice(project, "tst_Kind", named("Kind"), { New: [0, L("New")], Old: [7, L("Old"), L("Gone")] });
    expect(set.New.value).toBe(123_450_000);
    expect(set.Old).toMatchObject({ n: 7, value: 123_450_007, description: L("Gone") });
    expect(set[CHOICE_SET]).toMatchObject({ kind: "global", logicalName: "tst_kind", keys: ["New", "Old"] });
    const raw = localChoice(project, { Low: [0, L("Low")] }, { values: "raw" });
    expect(raw.Low.value).toBe(0);
    expect(raw[CHOICE_SET].kind).toBe("local");
    expect(existingChoice("Tst_Region")).toEqual({ kind: "existingChoice", logicalName: "tst_region" });
  });

  it("gives lookups their Web API names", () => {
    const column = lookup("tst_OwnerUserId", { ...named("Owner"), target: "systemuser" });
    expect(column).toMatchObject({
      navigationProperty: "tst_OwnerUserId",
      webApiValue: "_tst_owneruserid_value",
      cascade: "removeLink",
    });
    expect(customer("tst_ClientId", named("Client")).webApiValue).toBe("_tst_clientid_value");
  });

  it("types a table's names, keys and status values", () => {
    const status = statusReasons(project, { active: { Draft: [0, L("Draft")] }, inactive: { Done: [1, L("Done")] } });
    const thing = testTable(
      "tst_Thing",
      { code: textColumn("tst_Code") },
      {
        status,
        keys: { byCode: { display: L("Code"), columns: ["code", "primary"] } },
      },
    );
    expect(thing).toMatchObject({ logicalName: "tst_thing", entitySetName: "tst_things", primaryId: "tst_thingid" });
    expect(thing.keys).toEqual([
      { code: "byCode", schemaName: "tst_Thing_byCode", display: L("Code"), columns: ["tst_code", "tst_thingname"] },
    ]);
    expect(thing.status).toEqual({ Active: 1, Inactive: 2, Draft: 123_450_000, Done: 123_450_001 });
    expect(thing.state).toEqual({ Active: 0, Inactive: 1 });
    expect(thing.settings).toEqual({
      audit: true,
      notes: false,
      activities: false,
      quickCreate: true,
      changeTracking: false,
      duplicateDetection: false,
    });
  });

  it("makes entity set names the way Dataverse does", () => {
    expect(testTable("tst_Category", {}).entitySetName).toBe("tst_categories");
    expect(testTable("tst_Address", {}).entitySetName).toBe("tst_addresses");
    expect(testTable("tst_Day", {}).entitySetName).toBe("tst_days");
    expect(existingTable("systemuser")).toEqual({
      kind: "existingTable",
      logicalName: "systemuser",
      primaryId: "systemuserid",
      entitySetName: "systemusers",
    });
  });

  it("defaults a many-to-many's intersect to its name", () => {
    const thing = testTable("tst_Thing", {});
    expect(manyToMany("tst_Thing_Tag", thing, thing)).toMatchObject({ intersect: "tst_thing_tag", menuA: undefined });
  });
});

/** The precision of each number kind built with no options. */
function decimalPrecision() {
  return [
    decimal("tst_D", named("D")).precision,
    money("tst_M", named("M")).precision,
    float("tst_F", named("F")).precision,
    bigNumber("tst_B", named("B")).precision,
    wholeNumber("tst_W", named("W")).precision,
  ];
}
