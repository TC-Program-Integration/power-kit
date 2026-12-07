import { describe, expect, it } from "vitest";
import {
  choice,
  decimal,
  file,
  globalChoice,
  image,
  localChoice,
  memo,
  money,
  statusReasons,
  text,
  wholeNumber,
  type Column,
  type Schema,
} from "@schema-dsl";
import { errors, L, named, testProject, testSchema, testTable } from "./helpers";

const project = testProject();
const one = (column: Column) => testSchema({ tables: [testTable("tst_Thing", { a: column })] });
const at = "tables.tst_thing.columns.tst_a";
const autonumber = (pattern: string, format: "text" | "email" = "text") =>
  one(text("tst_A", { ...named("A"), autonumber: pattern, format }));
const status = (spec: Parameters<typeof statusReasons>[1]) =>
  testSchema({ tables: [testTable("tst_Thing", {}, { status: statusReasons(project, spec) })] });

/** A schema whose errors should mention `expected` at a path starting with `path`. */
const cases: [string, () => Schema, string, string][] = [
  ["an empty text length", () => one(text("tst_A", { ...named("A"), maxLength: 0 })), `${at}.maxLength`, "1 to 4000"],
  ["an autonumber on an email", () => autonumber("A-{SEQNUM:4}", "email"), `${at}.autonumber`, "text format"],
  ["an autonumber without SEQNUM", () => autonumber("A-{RANDSTRING:3}"), `${at}.autonumber`, "exactly one {SEQNUM:n}"],
  ["two SEQNUM", () => autonumber("{SEQNUM:3}-{SEQNUM:3}"), `${at}.autonumber`, "exactly one"],
  ["a RANDSTRING over 6", () => autonumber("{SEQNUM:3}-{RANDSTRING:7}"), `${at}.autonumber`, "{RANDSTRING:7}"],
  ["an unknown placeholder", () => autonumber("{SEQNUM:3}-{YEAR}"), `${at}.autonumber`, "{YEAR}"],
  [
    "a memo over 1,048,576",
    () => one(memo("tst_A", { ...named("A"), maxLength: 2_000_000 })),
    `${at}.maxLength`,
    "1048576",
  ],
  [
    "a whole number minimum out of range",
    () => one(wholeNumber("tst_A", { ...named("A"), min: -3_000_000_000 })),
    `${at}.min`,
    "from",
  ],
  [
    "a minimum above the maximum",
    () => one(wholeNumber("tst_A", { ...named("A"), min: 5, max: 1 })),
    at,
    "above the maximum",
  ],
  [
    "a decimal precision of 11",
    () => one(decimal("tst_A", { ...named("A"), precision: 11 })),
    `${at}.precision`,
    "0 to 10",
  ],
  [
    "a currency precision of 5",
    () => one(money("tst_A", { ...named("A"), precision: 5 })),
    `${at}.precision`,
    "0 to 4",
  ],
  [
    "a file over 10 GB",
    () => one(file("tst_A", { ...named("A"), maxSizeKb: 20_000_000 })),
    `${at}.maxSizeKb`,
    "file size",
  ],
  [
    "an image over 30 MB",
    () => one(image("tst_A", { ...named("A"), maxSizeKb: 40_000 })),
    `${at}.maxSizeKb`,
    "image size",
  ],
  [
    "two primary images",
    () =>
      testSchema({
        tables: [
          testTable("tst_Thing", {
            a: image("tst_A", { ...named("A"), primary: true }),
            b: image("tst_B", { ...named("B"), primary: true }),
          }),
        ],
      }),
    "tables.tst_thing.columns",
    "Only one image",
  ],
  [
    "a default that isn't an option",
    () => one(choice("tst_A", { ...named("A"), set: localChoice(project, { X: [0, L("X")] }), default: 5 })),
    `${at}.default`,
    "isn't one of",
  ],
  [
    "a primary column that isn't text",
    () => testSchema({ tables: [testTable("tst_Thing", {}, { primary: memo("tst_Name", named("Name")) as never })] }),
    "tables.tst_thing.primary",
    "single line of text",
  ],
  [
    "a choice without options",
    () => one(choice("tst_A", { ...named("A"), set: localChoice(project, {}) })),
    at,
    "at least one option",
  ],
  [
    "a camelCase option key",
    () => one(choice("tst_A", { ...named("A"), set: localChoice(project, { bad: [0, L("Bad")] }) })),
    `${at}.bad`,
    "PascalCase",
  ],
  [
    "an option number over 9999",
    () => one(choice("tst_A", { ...named("A"), set: localChoice(project, { Big: [10_000, L("Big")] }) })),
    `${at}.Big`,
    "0 to 9999",
  ],
  [
    "a negative raw value",
    () =>
      one(choice("tst_A", { ...named("A"), set: localChoice(project, { Neg: [-1, L("Neg")] }, { values: "raw" }) })),
    `${at}.Neg`,
    "0 to 2147483647",
  ],
  [
    "a value used twice",
    () =>
      testSchema({ choices: [globalChoice(project, "tst_Kind", named("Kind"), { A: [1, L("A")], B: [1, L("B")] })] }),
    "choices.tst_kind.B",
    "used twice",
  ],
  [
    "a status reason called Active",
    () => status({ active: { Active: [0, L("Active")] } }),
    "tables.tst_thing.status.Active",
    "built-in",
  ],
  [
    "a raw status reason of 2",
    () => status({ inactive: { Closed: [2, L("Closed")] }, values: "raw" }),
    "tables.tst_thing.status",
    "Inactive is 2",
  ],
  [
    "two status reasons with one value",
    () => status({ active: { A: [3, L("A")] }, inactive: { B: [3, L("B")] } }),
    "tables.tst_thing.status.B",
    "used twice",
  ],
];

describe("column, choice and status checks", () => {
  for (const [name, schema, path, expected] of cases) {
    it(`refuses ${name}`, () => {
      expect(
        errors(schema())
          .filter((e) => e.startsWith(path))
          .join("\n"),
      ).toContain(expected);
    });
  }

  it("accepts a valid autonumber", () => {
    expect(errors(autonumber("REQ-{DATETIMEUTC:yyyy}-{SEQNUM:5}-{RANDSTRING:4}"))).toEqual([]);
  });
});
