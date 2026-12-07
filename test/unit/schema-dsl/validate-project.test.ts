import { describe, expect, it } from "vitest";
import { defineProject, type Schema } from "@schema-dsl";
import { errors, L, testProject, testSchema, testTable, textColumn, warnings } from "./helpers";

const flows = { uniqueName: "TestFlows", publisher: "TestPublisher", prefix: "tst", optionPrefix: 12345 };
const withPublisher = (changes: Partial<typeof flows>) =>
  testSchema({}, testProject({ publisherFrom: { ...flows, ...changes } }));

/** A schema whose problems should mention `expected` at `path`. */
const cases: [string, () => Schema, string, string][] = [
  ["a prefix that is too long", () => withPublisher({ prefix: "toolongprefix" }), "project.publisher.prefix", "2 to 8"],
  ["the reserved mscrm prefix", () => withPublisher({ prefix: "mscrmx" }), "project.publisher.prefix", "mscrm"],
  [
    "an option prefix out of range",
    () => withPublisher({ optionPrefix: 9 }),
    "project.publisher.optionPrefix",
    "10000 to 99999",
  ],
  [
    "a publisher display name",
    () => withPublisher({ publisher: "Test Publisher" }),
    "project.publisher.uniqueName",
    "unique name",
  ],
  ["a bad key", () => testSchema({}, testProject({ key: "Bad Key" })), "project.key", "lower-case"],
  ["an id that isn't a GUID", () => testSchema({}, testProject({ id: "123" })), "project.id", "GUID"],
  [
    "a solution name with spaces",
    () => testSchema({}, testProject({ solution: { uniqueName: "My tables", display: L("Tables") } })),
    "project.solution.uniqueName",
    "unique name",
  ],
  [
    "the flows' solution",
    () => testSchema({}, testProject({ solution: { uniqueName: "testflows", display: L("Tables") } })),
    "project.solution.uniqueName",
    "own solution",
  ],
  [
    "the same language twice",
    () => testSchema({}, testProject({ languages: { en: 1033, fr: 1033 } })),
    "project.languages",
    "two different",
  ],
];

describe("project checks", () => {
  for (const [name, schema, path, expected] of cases) {
    it(`refuses ${name}`, () => {
      expect(
        errors(schema())
          .filter((e) => e.startsWith(`${path}:`))
          .join("\n"),
      ).toContain(expected);
    });
  }

  it("accepts the test schema", () => {
    expect(errors(testSchema())).toEqual([]);
  });

  it("warns that an empty schema deletes everything", () => {
    expect(warnings(testSchema({ tables: [] }))).toEqual([expect.stringContaining("deletes everything")]);
  });

  it("keeps the languages given", () => {
    const project = defineProject({ ...testProject(), publisherFrom: flows, languages: { en: 4105, fr: 3084 } });
    expect(project.languages).toEqual({ en: 4105, fr: 3084 });
  });
});

describe("label checks", () => {
  it("refuses a missing French text", () => {
    const thing = testTable("tst_Thing", {}, { display: { en: "Thing", fr: " " } });
    expect(errors(testSchema({ tables: [thing] }))).toEqual([
      expect.stringMatching(/^tables\.tst_thing\.display: .*English and a French/),
    ]);
  });

  it("refuses spaces around a text", () => {
    const thing = testTable("tst_Thing", {}, { description: L(" About it") });
    expect(errors(testSchema({ tables: [thing] }))).toEqual([expect.stringContaining("spaces at the start or end")]);
  });

  it("warns when several words are the same in both languages, not one", () => {
    const thing = testTable(
      "tst_Thing",
      { a: textColumn("tst_A") },
      { plural: { en: "Many things", fr: "Many things" }, display: { en: "Notes", fr: "Notes" } },
    );
    expect(warnings(testSchema({ tables: [thing] }))).toEqual([
      expect.stringMatching(/^tables\.tst_thing\.plural: .*"Many things"/),
    ]);
  });
});
