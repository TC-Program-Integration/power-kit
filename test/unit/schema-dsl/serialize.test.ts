import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { FORMAT_VERSION, serialize, validate } from "@schema-dsl";
import full from "../../fixtures/schema/full-project";
import { testSchema } from "./helpers";

/** The JSON text of a value, as dist/schema.json would hold it. */
const asFile = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

describe("serialize", () => {
  it("writes the full test schema as test/fixtures/schema/full.json", () => {
    // Compared as JSON: the fixture is formatted by Prettier, the build writes JSON.stringify's layout
    expect(JSON.parse(asFile(serialize(full, "test")))).toEqual(
      JSON.parse(fs.readFileSync("test/fixtures/schema/full.json", "utf8")),
    );
  });

  it("finds only the expected warnings in the full test schema", () => {
    expect(validate(full).filter((p) => p.severity === "error")).toEqual([]);
  });

  it("writes the same text twice", () => {
    expect(asFile(serialize(full, "x"))).toBe(asFile(serialize(full, "x")));
  });

  it("keeps the written order of options and sorts the rest", () => {
    const json = serialize(full, "test") as {
      tables: {
        logicalName: string;
        columns: { logicalName: string; choice?: { local?: { options: { value: number }[] } } }[];
      }[];
    };
    expect(json.tables.map((t) => t.logicalName)).toEqual(["ft_finding", "ft_request", "ft_simulator"]);
    const request = json.tables[1];
    const names = request.columns.map((c) => c.logicalName);
    expect(names).toEqual([...names].sort());
    expect(
      request.columns.find((c) => c.logicalName === "ft_priority")?.choice?.local?.options.map((o) => o.value),
    ).toEqual([0, 5]);
  });

  it("names its format and version", () => {
    expect(serialize(testSchema(), "kit 1.6.0")).toMatchObject({
      format: "schema-as-code",
      formatVersion: FORMAT_VERSION,
      generatedBy: "kit 1.6.0",
    });
  });

  it("writes lookups only as relationships", () => {
    const json = serialize(full, "test") as {
      tables: { columns: { type: string }[] }[];
      relationships: { kind: string }[];
    };
    expect(json.tables.flatMap((t) => t.columns.map((c) => c.type))).not.toContain("lookup");
    expect(json.relationships.filter((r) => r.kind === "oneToMany")).toHaveLength(6);
  });
});
