import { createHash } from "node:crypto";
import fs from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The golden contract fixtures are copied into the Schema as Code plugin's checks, which assert the
 * same hash. Changing a fixture (a change of the dist/schema.json format) therefore means updating
 * test/fixtures/schema/HASH here and the constant in the plugin, on purpose.
 *
 * Changed once, for the file and image columns: their searchable flag is now false by default and
 * validation refuses true, because Dataverse never allows them in Advanced find. That flipped the two
 * file/image columns of full.json (ft_SlaDocument, ft_Picture) from true to false, which moved the hash
 * from 1317fbf3…b0a0e to aa76de86…2e9d. The plugin's constant must be updated to the same value.
 *
 * forms-views.json (serialize's opt-in `formsAndViews` output) is deliberately not hashed: it is not part of the
 * contract the plugin reads today, and minimal.json and full.json did not change when forms and views were added.
 */
const dir = "test/fixtures/schema";

/** sha256 of minimal.json then full.json, line endings normalized. */
function contractHash(): string {
  const hash = createHash("sha256");
  for (const name of ["minimal.json", "full.json"])
    hash.update(fs.readFileSync(`${dir}/${name}`, "utf8").replaceAll("\r\n", "\n"));
  return hash.digest("hex");
}

describe("contract fixtures", () => {
  it("match the hash the plugin checks against", () => {
    expect(contractHash()).toBe(fs.readFileSync(`${dir}/HASH`, "utf8").trim());
  });
});
