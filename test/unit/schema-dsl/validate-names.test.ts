import { describe, expect, it } from "vitest";
import { choice, existingChoice, globalChoice, image, lookup, manyToMany, money, text, type Schema } from "@schema-dsl";
import { errors, L, named, testProject, testSchema, testTable, textColumn } from "./helpers";

const project = testProject();
const thing = (columns = {}, changes = {}) => testTable("tst_Thing", columns, changes);
const tables = (...list: ReturnType<typeof thing>[]) => testSchema({ tables: list });
const kind = globalChoice(project, "tst_Kind", named("Kind"), { A: [0, L("A")] });

/** A schema whose errors should mention `expected` at a path starting with `path`. */
const cases: [string, () => Schema, string, string][] = [
  ["a table without the prefix", () => tables(testTable("abc_Thing", {})), "tables.abc_thing", 'start with "tst_"'],
  [
    "a table name over 50 characters",
    () => tables(testTable(`tst_${"x".repeat(50)}`, {})),
    "tables.tst_x",
    "longer than 50",
  ],
  ["two tables with one name", () => tables(thing(), testTable("tst_THING", {})), "tables.tst_thing", "used twice"],
  [
    "a table replacing itself",
    () => tables(thing({}, { previously: "tst_Thing" })),
    "tables.tst_thing.previously",
    "itself",
  ],
  [
    "two columns with one name",
    () => tables(thing({ a: textColumn("tst_Code"), b: textColumn("tst_CODE") })),
    "tables.tst_thing.columns.tst_code",
    "used twice",
  ],
  [
    "a column replacing itself",
    () => tables(thing({ a: text("tst_A", { ...named("A"), previously: "TST_A" }) })),
    "tables.tst_thing.columns.tst_a.previously",
    "itself",
  ],
  [
    "a column clashing with a lookup's name column",
    () =>
      tables(
        thing({ a: lookup("tst_Owner", { ...named("Owner"), target: "systemuser" }), b: textColumn("tst_OwnerName") }),
      ),
    "tables.tst_thing.columns.tst_owner",
    '"tst_ownername"',
  ],
  [
    "a column clashing with a money base",
    () => tables(thing({ a: money("tst_Fee", named("Fee")), b: textColumn("tst_Fee_Base") })),
    "tables.tst_thing.columns.tst_fee",
    "tst_fee_base",
  ],
  [
    "a column clashing with an image id",
    () => tables(thing({ a: image("tst_Pic", named("Pic")), b: textColumn("tst_PicId") })),
    "tables.tst_thing.columns.tst_pic",
    "tst_picid",
  ],
  [
    "a key name over 100 characters",
    () =>
      tables(
        testTable(
          `tst_${"T".repeat(45)}`,
          {},
          { keys: { [`k${"x".repeat(60)}`]: { display: L("K"), columns: ["primary"] } } },
        ),
      ),
    "tables.tst_t",
    "longer than 100",
  ],
  [
    "a global choice without the prefix",
    () => testSchema({ choices: [globalChoice(project, "abc_Kind", named("Kind"), { A: [0, L("A")] })] }),
    "choices.abc_kind",
    'start with "tst_"',
  ],
  [
    "two global choices with one name",
    () => testSchema({ choices: [kind, globalChoice(project, "tst_KIND", named("Kind"), { A: [0, L("A")] })] }),
    "choices.tst_kind",
    "used twice",
  ],
  [
    "a choice both owned and existing",
    () =>
      testSchema({
        tables: [thing({ a: choice("tst_A", { ...named("A"), set: existingChoice("tst_kind") }) })],
        choices: [kind],
      }),
    "choices.tst_kind",
    "both as an existing",
  ],
  [
    "a relationship without the prefix",
    () => tables(thing({ a: lookup("tst_U", { ...named("U"), target: "systemuser", relationship: "user_things" }) })),
    "relationships.user_things",
    'start with "tst_"',
  ],
  [
    "two relationships with one name",
    () =>
      tables(
        thing({
          a: lookup("tst_U", { ...named("U"), target: "systemuser", relationship: "tst_rel" }),
          b: lookup("tst_V", { ...named("V"), target: "systemuser", relationship: "tst_rel" }),
        }),
      ),
    "relationships.tst_rel",
    "used twice",
  ],
  [
    "an intersect name over 50 characters",
    () => {
      const t = thing();
      return testSchema({
        tables: [t],
        manyToMany: [manyToMany("tst_Thing_Thing", t, t, { intersect: `tst_${"i".repeat(60)}` })],
      });
    },
    "relationships.tst_Thing_Thing.intersect",
    "longer than 50",
  ],
];

describe("name checks", () => {
  for (const [name, schema, path, expected] of cases) {
    it(`refuses ${name}`, () => {
      expect(
        errors(schema())
          .filter((e) => e.startsWith(path))
          .join("\n"),
      ).toContain(expected);
    });
  }
});
