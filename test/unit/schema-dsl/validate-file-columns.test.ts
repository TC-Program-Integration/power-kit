import { describe, expect, it } from "vitest";
import { file, image, text, type Column } from "@schema-dsl";
import { errors, named, testSchema, testTable } from "./helpers";

const one = (column: Column) => testSchema({ tables: [testTable("tst_Thing", { a: column })] });
const at = "tables.tst_thing.columns.tst_a";

describe("file and image column checks", () => {
  it("refuses a file column set searchable", () => {
    expect(
      errors(one(file("tst_A", { ...named("A"), searchable: true })))
        .filter((e) => e.startsWith(`${at}.searchable`))
        .join("\n"),
    ).toContain("File and image columns can't be searchable in Dataverse: remove searchable or set it to false.");
  });

  it("refuses an image column set searchable", () => {
    expect(
      errors(one(image("tst_A", { ...named("A"), searchable: true })))
        .filter((e) => e.startsWith(`${at}.searchable`))
        .join("\n"),
    ).toContain("File and image columns can't be searchable in Dataverse");
  });

  it("accepts file and image columns that are not searchable, the default", () => {
    expect(errors(one(file("tst_A", named("A"))))).toEqual([]);
    expect(errors(one(image("tst_A", { ...named("A"), searchable: false })))).toEqual([]);
  });

  it("still accepts a searchable text column", () => {
    expect(errors(one(text("tst_A", { ...named("A"), searchable: true })))).toEqual([]);
  });
});
