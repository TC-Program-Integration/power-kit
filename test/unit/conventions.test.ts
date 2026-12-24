import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

// Reading every file of the package is slow on a busy machine (coverage, several workers), so it gets more than 5 seconds.
vi.setConfig({ testTimeout: 30_000 });

/**
 * Guards the rules of the conventions page: markup is JSX, styles are in .css files, and nothing builds DOM by hand
 * or from strings (https://tc-program-integration.github.io/docs/internal/guide/8-reference/project/conventions/).
 */
/** The package's source. */
const kitDir = path.resolve(".");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith(".d.ts") ? [full] : [];
  });
}

const rules: { name: string; pattern: RegExp }[] = [
  { name: "document.createElement", pattern: /\bcreateElement\s*\(/ },
  { name: "innerHTML / outerHTML / insertAdjacentHTML", pattern: /\b(innerHTML|outerHTML|insertAdjacentHTML)\b/ },
  { name: "dangerouslySetInnerHTML", pattern: /dangerouslySetInnerHTML/ },
  { name: "an inline style prop (style={...})", pattern: /\bstyle=\{/ },
  { name: "a <style> element or style text", pattern: /<style\b|\.style\.cssText|insertRule/ },
  { name: "HTML tags inside a string", pattern: /[`"'][^`"'\n]*<\/?[a-z][a-z0-9-]*[\s>/][^`"'\n]*[`"']/ },
];

describe("source conventions", () => {
  const kitFiles = ["core", "ui", "schema-dsl"].flatMap((dir) => sourceFiles(path.join(kitDir, dir)));

  for (const rule of rules) {
    it(`no ${rule.name} in the package`, () => {
      const offenders = kitFiles.filter((file) =>
        fs
          .readFileSync(file, "utf8")
          .split("\n")
          .some((line) => !/^\s*(\*|\/\/|\/\*)/.test(line) && rule.pattern.test(line)),
      );
      expect(offenders.map((file) => path.relative(".", file))).toEqual([]);
    });
  }

  it("keeps the core free of React and the UI kit", () => {
    const offenders = kitFiles
      .filter((file) => path.relative(kitDir, file).startsWith("core"))
      .filter((file) => /from "(react|react-dom[^"]*|\.\.\/ui[^"]*|@ui[^"]*)"/.test(fs.readFileSync(file, "utf8")));
    expect(offenders.map((file) => path.relative(kitDir, file))).toEqual([]);
  });

  it("keeps the schema builders free of Xrm, React and Node (web resources import them through @schema)", () => {
    const offenders = kitFiles
      .filter((file) => path.relative(kitDir, file).startsWith("schema-dsl"))
      .filter((file) =>
        [...fs.readFileSync(file, "utf8").matchAll(/from "([^"]+)"/g)].some(([, spec]) => {
          if (/^(react|@core|@ui|node:)/.test(spec)) return true;
          // A relative import leaving schema-dsl lands in the kit's core or ui (schema-dsl/core is its own).
          return (
            spec.startsWith(".") &&
            /^(core|ui)([\\/]|$)/.test(path.relative(kitDir, path.resolve(path.dirname(file), spec)))
          );
        }),
      );
    expect(offenders.map((file) => path.relative(kitDir, file))).toEqual([]);
  });
});
