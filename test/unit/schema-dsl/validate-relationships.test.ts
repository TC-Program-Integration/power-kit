import { describe, expect, it } from "vitest";
import { existingTable, lookup, manyToMany, memo, text, type yesNo, type Schema, type Table } from "@schema-dsl";
import { errors, L, named, testSchema, testTable, textColumn } from "./helpers";

const parent = testTable("tst_Parent", {});
const link = (
  schemaName: string,
  target: () => Table | ReturnType<typeof existingTable>,
  cascade?: "parental" | "restrict",
) => lookup(schemaName, { ...named(schemaName), target, cascade });
const keyed = (
  columns: Record<string, ReturnType<typeof text> | ReturnType<typeof memo> | ReturnType<typeof yesNo>>,
  keys: Record<string, string[]>,
) =>
  testSchema({
    tables: [
      testTable("tst_Thing", columns, {
        keys: Object.fromEntries(Object.entries(keys).map(([k, c]) => [k, { display: L(k), columns: c as never }])),
      }),
    ],
  });

/** A schema whose errors should mention `expected` at a path starting with `path`. */
const cases: [string, () => Schema, string, string][] = [
  [
    "a lookup to an unknown table",
    () =>
      testSchema({
        tables: [testTable("tst_Thing", { a: lookup("tst_A", { ...named("A"), target: "tst_nowhere" }) })],
      }),
    "tables.tst_thing.columns.tst_a",
    "neither a table",
  ],
  [
    "a lookup to a table that isn't listed",
    () => testSchema({ tables: [testTable("tst_Thing", { a: link("tst_A", () => parent) })] }),
    "tables.tst_thing.columns.tst_a",
    "isn't listed",
  ],
  [
    "a parental lookup to users",
    () =>
      testSchema({
        tables: [testTable("tst_Thing", { a: link("tst_A", () => existingTable("systemuser"), "parental") })],
      }),
    "tables.tst_thing.columns.tst_a",
    "delete these records",
  ],
  [
    "a table as its own parent",
    () => {
      const self: Table = testTable("tst_Thing", { a: link("tst_A", () => self, "parental") });
      return testSchema({ tables: [self] });
    },
    "tables.tst_thing.columns.tst_a",
    "own parent",
  ],
  [
    "two parental lookups",
    () => {
      const other = testTable("tst_Other", {});
      return testSchema({
        tables: [
          parent,
          other,
          testTable("tst_Thing", {
            a: link("tst_A", () => parent, "parental"),
            b: link("tst_B", () => other, "parental"),
          }),
        ],
      });
    },
    "tables.tst_thing",
    "only one parental",
  ],
  [
    "a many-to-many with an unlisted table",
    () => {
      const thing = testTable("tst_Thing", {});
      return testSchema({ tables: [thing], manyToMany: [manyToMany("tst_Thing_Parent", thing, parent)] });
    },
    "relationships.tst_Thing_Parent",
    "isn't listed",
  ],
  [
    "more than 10 keys",
    () =>
      keyed(
        { a: textColumn("tst_A") },
        Object.fromEntries(
          Array.from({ length: 11 }, (_, i) => [`k${i}`, i === 0 ? ["a"] : ["primary", "a"].slice(0, 1 + (i % 2))]),
        ),
      ),
    "tables.tst_thing.keys",
    "at most 10",
  ],
  ["a key without columns", () => keyed({}, { none: [] }), "tables.tst_thing.keys.none", "1 to 16"],
  ["a key on an unknown column", () => keyed({}, { odd: ["missing"] }), "tables.tst_thing.keys.odd", '"missing"'],
  [
    "a key on a memo",
    () => keyed({ m: memo("tst_M", named("M")) }, { memo: ["m"] }),
    "tables.tst_thing.keys.memo",
    "memo column",
  ],
  [
    "a key over 900 bytes",
    () => keyed({ a: text("tst_A", { ...named("A"), maxLength: 500 }) }, { big: ["a"] }),
    "tables.tst_thing.keys.big",
    "900",
  ],
  [
    "two keys on the same columns",
    () => keyed({ a: textColumn("tst_A") }, { one: ["a", "primary"], two: ["primary", "a"] }),
    "tables.tst_thing.keys.two",
    'same columns as the key "one"',
  ],
];

describe("relationship and key checks", () => {
  for (const [name, schema, path, expected] of cases) {
    it(`refuses ${name}`, () => {
      expect(
        errors(schema())
          .filter((e) => e.startsWith(path))
          .join("\n"),
      ).toContain(expected);
    });
  }

  it("accepts a lookup by logical name to an existing table listed in existing", () => {
    const thing = testTable("tst_Thing", { a: lookup("tst_A", { ...named("A"), target: "Contact" }) });
    expect(errors(testSchema({ tables: [thing], existing: [existingTable("contact")] }))).toEqual([]);
  });
});
