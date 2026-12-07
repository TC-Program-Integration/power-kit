#!/usr/bin/env node
/**
 * The "version" step of `pnpm version`: gives both packages the version just written to the root package.json,
 * so @tc-program-integration/power-kit (npm) and power-flowkit (PyPI) always share a number and one tag.
 * The version script then runs `uv lock`, and `pnpm version` commits and tags them together.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

/** Each manifest whose version follows the root's, and how its version is written. */
const manifests = [
  { file: "packages/power-kit/package.json", pattern: /"version": "[^"]*"/, value: `"version": "${version}"` },
  { file: "packages/flowkit/pyproject.toml", pattern: /^version = "[^"]*"/m, value: `version = "${version}"` },
  { file: "pyproject.toml", pattern: /^version = "[^"]*"/m, value: `version = "${version}"` },
];

for (const manifest of manifests) {
  const file = path.join(root, manifest.file);
  const text = fs.readFileSync(file, "utf8");
  const next = text.replace(manifest.pattern, manifest.value);
  if (next !== text) fs.writeFileSync(file, next);
  console.log(`${manifest.file}: ${version}`);
}
