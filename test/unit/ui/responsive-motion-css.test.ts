import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COMPACT_BELOW, DIALOG_BELOW, SHEET_BELOW, TABLE_BELOW } from "@ui";

function cssFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? cssFiles(full) : entry.name.endsWith(".css") ? [full] : [];
  });
}

describe("responsive breakpoints, motion utilities, and forced-colors", () => {
  it("keeps responsive.css breakpoint constants in sync with useFormFactor.ts", () => {
    const css = fs.readFileSync("ui/responsive/responsive.css", "utf8");
    const parseBp = (name: string) => Number(new RegExp(`${name}:\\s*(\\d+)px`).exec(css)?.[1]);
    expect(parseBp("--pp-bp-compact")).toBe(COMPACT_BELOW);
    expect(parseBp("--pp-bp-dialog")).toBe(DIALOG_BELOW);
    expect(parseBp("--pp-bp-table")).toBe(TABLE_BELOW);
    expect(parseBp("--pp-bp-sheet")).toBe(SHEET_BELOW);
    expect(css).toContain(`max-width: ${COMPACT_BELOW - 1}px`);
    expect(css).toContain(`max-width: ${DIALOG_BELOW - 1}px`);
    expect(css).toContain(`max-width: ${TABLE_BELOW - 1}px`);
  });

  it("defines stagger delays for 6 children and shimmer skeleton with reduced/off overrides", () => {
    const utilities = fs.readFileSync("ui/motion/motion-utilities.css", "utf8");
    const modes = fs.readFileSync("ui/motion/motion-modes.css", "utf8");
    expect(utilities).toContain("--pp-stagger-step: 40ms");
    for (let i = 1; i <= 6; i++) {
      expect(utilities).toContain(`.pp-stagger > *:nth-child(${i})`);
    }
    expect(utilities).toContain("@keyframes pp-shimmer");
    expect(utilities).toContain(".pp-skeleton");
    expect(utilities).toContain("@media (prefers-reduced-motion: reduce)");
    expect(utilities).toContain(':root[data-motion="reduced"] .pp-skeleton');
    expect(utilities).toContain(':root[data-motion="off"] .pp-skeleton');
    expect(modes).toContain("animation-delay: 0s !important");
    expect(modes).toContain("animation: none !important");
  });

  it("uses --pp-fast/base/slow and --pp-ease tokens instead of literal ms/ease transitions", () => {
    const offenders = cssFiles("ui").filter((file) => {
      const content = fs.readFileSync(file, "utf8");
      return content
        .split("\n")
        .some(
          (line) =>
            /(transition|animation)\s*:/.test(line) &&
            (/\b\d+ms\b/.test(line) || /\bease(?:-in|-out|-in-out)?\b/.test(line.replace(/var\([^)]+\)/g, ""))),
        );
    });
    expect(offenders).toEqual([]);
  });

  it("keeps forced-colors boundaries for cards, chips, segmented, tabs, buttons, and scheduler bars", () => {
    const forced = fs.readFileSync("ui/theme/forced-colors.css", "utf8");
    for (const selector of [
      ".pp-card",
      ".pp-badge",
      ".pp-alert",
      ".pp-toast",
      ".pp-segmented",
      '.pp-segment[aria-checked="true"]',
      '.pp-tab[aria-selected="true"]',
      ".pp-sc .rbc-event",
      ".pp-tg-bar",
      ".pp-button",
    ]) {
      expect(forced).toContain(selector);
    }
    expect(forced).toContain("CanvasText");
    expect(forced).toContain("Highlight");
  });

  it("caps overlay/popover containers within 320px viewports", () => {
    expect(fs.readFileSync("ui/toast/toast.css", "utf8")).toContain("min(360px, calc(100vw - 32px))");
    expect(fs.readFileSync("ui/menu/menu.css", "utf8")).toContain("max-width: calc(100vw - 16px)");
    expect(fs.readFileSync("ui/record-picker/record-picker.css", "utf8")).toContain("min(600px, calc(100vw - 24px))");
  });
});
