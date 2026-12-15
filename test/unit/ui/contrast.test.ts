import fs from "node:fs";
import { describe, expect, it } from "vitest";

/** Parses `--pp-*` custom property hex declarations inside a CSS selector block. */
function parseVars(css: string, selectorPattern: RegExp): Record<string, string> {
  const match = selectorPattern.exec(css);
  if (!match?.[1]) throw new Error(`Missing CSS block for ${selectorPattern}`);
  const vars: Record<string, string> = {};
  for (const [, name, value] of match[1].matchAll(/(--pp-[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    const trimmed = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(trimmed)) vars[name] = trimmed.toLowerCase();
  }
  return vars;
}

function rgb(hex: string): [number, number, number] {
  const clean = hex.slice(1);
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

function mixHex(fg: string, bg: string, weight: number): string {
  const [r1, g1, b1] = rgb(fg);
  const [r2, g2, b2] = rgb(bg);
  const channel = (a: number, b: number) =>
    Math.round(a * weight + b * (1 - weight))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r1, r2)}${channel(g1, g2)}${channel(b1, b2)}`;
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const tokensCss = fs.readFileSync("ui/tokens.css", "utf8");
const themeCss = fs.readFileSync("ui/theme/theme.css", "utf8");

const light = parseVars(tokensCss, /:root\s*\{([\s\S]*?)\}/);
const dark = { ...light, ...parseVars(themeCss, /:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/) };
const high = { ...light, ...parseVars(themeCss, /:root\[data-contrast="high"\]\s*\{([\s\S]*?)\}/) };
const darkHigh = {
  ...high,
  ...parseVars(themeCss, /:root\[data-theme="dark"\]\[data-contrast="high"\]\s*\{([\s\S]*?)\}/),
};

const themes = [
  ["light", light],
  ["dark", dark],
  ["high", high],
  ["dark-high", darkHigh],
] as const;

const textTokens = [
  "--pp-text",
  "--pp-muted",
  "--pp-accent",
  "--pp-error",
  "--pp-success",
  "--pp-warning",
  "--pp-info",
];
const tintTokens = ["--pp-accent", "--pp-error", "--pp-success", "--pp-warning", "--pp-info"];

describe("WCAG 2.2 AA contrast across all 4 colour themes", () => {
  for (const [name, vars] of themes) {
    describe(`${name} theme`, () => {
      it("meets 4.5:1 for text, muted, accent, error, success, warning, and info on surface and surface-alt", () => {
        for (const fg of textTokens) {
          expect(contrastRatio(vars[fg], vars["--pp-surface"]), `${name} ${fg} on surface`).toBeGreaterThanOrEqual(4.5);
          expect(
            contrastRatio(vars[fg], vars["--pp-surface-alt"]),
            `${name} ${fg} on surface-alt`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      });

      it("meets 4.5:1 for on-accent on accent", () => {
        expect(contrastRatio(vars["--pp-on-accent"], vars["--pp-accent"])).toBeGreaterThanOrEqual(4.5);
      });

      it("meets 3.0:1 for borders and muted disabled labels on surfaces", () => {
        expect(contrastRatio(vars["--pp-border"], vars["--pp-surface"])).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(vars["--pp-border"], vars["--pp-surface-alt"])).toBeGreaterThanOrEqual(3);
      });

      it("meets 4.5:1 for status foregrounds on their 12% surface tints", () => {
        for (const fg of tintTokens) {
          const tintBg = mixHex(vars[fg], vars["--pp-surface"], 0.12);
          expect(contrastRatio(vars[fg], tintBg), `${name} ${fg} on 12% tint`).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
});
