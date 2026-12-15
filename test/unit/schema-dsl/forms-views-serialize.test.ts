import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { FORMAT_VERSION, serialize } from "@schema-dsl";
import formsViews from "../../fixtures/schema/forms-views-project";
import full from "../../fixtures/schema/full-project";

const fixture = "test/fixtures/schema/forms-views.json";
/** The JSON text of a value, as dist/schema.json would hold it. */
const asFile = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

describe("serialize: forms and views (opt-in)", () => {
  it("writes the forms and views schema as test/fixtures/schema/forms-views.json", () => {
    expect(JSON.parse(asFile(serialize(formsViews, "test", { formsAndViews: true })))).toEqual(
      JSON.parse(fs.readFileSync(fixture, "utf8")),
    );
  });

  it("writes no forms or views by default, so the contract output does not change", () => {
    for (const json of [
      serialize(formsViews, "test"),
      serialize(formsViews, "test", {}),
      serialize(formsViews, "test", { formsAndViews: false }),
    ]) {
      expect(json).not.toHaveProperty("forms");
      expect(json).not.toHaveProperty("views");
    }
    expect(asFile(serialize(formsViews, "test"))).toBe(asFile(serialize(formsViews, "test", { formsAndViews: false })));
  });

  it("is the contract output plus the forms and views, and leaves the format version alone", () => {
    const { forms, views, ...rest } = serialize(formsViews, "test", { formsAndViews: true });
    expect(rest).toEqual(serialize(formsViews, "test"));
    expect(Array.isArray(forms) && Array.isArray(views)).toBe(true);
    expect(rest.formatVersion).toBe(FORMAT_VERSION);
    expect(FORMAT_VERSION).toBe(1);
  });

  it("writes the same text twice, sorted by schema name whatever the written order", () => {
    const json = serialize(formsViews, "x", { formsAndViews: true }) as {
      forms: { schemaName: string }[];
      views: { schemaName: string }[];
    };
    expect(asFile(json)).toBe(asFile(serialize(formsViews, "x", { formsAndViews: true })));
    expect(json.forms.map((f) => f.schemaName)).toEqual(["tst_ThingMain", "tst_ThingQuick"]);
    expect(json.views.map((v) => v.schemaName)).toEqual(["tst_AllThings", "tst_CodedThings"]);
  });

  it("writes empty lists for a schema without forms or views, when asked", () => {
    expect(serialize(full, "test", { formsAndViews: true })).toMatchObject({ forms: [], views: [] });
  });
});
