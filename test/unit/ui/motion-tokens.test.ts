import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { exitMs, slideMs } from "@ui/motion/motion";

const css = (name: string) => fs.readFileSync(`packages/power-kit/ui/motion/${name}`, "utf8");
/** Milliseconds of a token (`--pp-base: 0.2s`) in `text`, from the first block that sets it. */
const token = (text: string, name: string) => {
  const match = new RegExp(`${name}:\\s*([\\d.]+)s`).exec(text);
  return Math.round(Number(match?.[1]) * 1000);
};

describe("the motion durations in code and in CSS", () => {
  afterEach(() => {
    Reflect.deleteProperty(document.documentElement.dataset, "motion");
  });

  it("match: an exit waits as long as the CSS animation takes, in every mode", () => {
    const full = css("motion.css");
    const modes = css("motion-modes.css");
    document.documentElement.dataset.motion = "full";
    expect([exitMs(), slideMs()]).toEqual([token(full, "--pp-base"), token(full, "--pp-slow")]);
    document.documentElement.dataset.motion = "reduced";
    expect([exitMs(), slideMs()]).toEqual([token(modes, "--pp-base"), token(modes, "--pp-slow")]);
  });

  it("do not stretch an animation past its token in the reduced mode", () => {
    expect(css("motion-modes.css")).not.toMatch(/(animation|transition)-duration/);
  });
});
