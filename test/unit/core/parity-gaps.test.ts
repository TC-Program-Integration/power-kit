/**
 * Known gaps between the native Xrm and the standalone client: operations the core calls that the standalone client
 * (core/standaloneClient.ts) does not implement, so a page opened without a parent Xrm fails on them
 * (core/navigation.ts: openAlertDialog, openErrorDialog, navigateTo, openForm).
 *
 * Each test states the behavior the native side has and expects it of the standalone side, using it.fails: it passes
 * while the gap exists and fails the day the operation is added, which is the cue to turn it into a normal it() in
 * parity-write.test.ts / parity-read.test.ts. Nothing is skipped.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { bothSides } from "../../helpers/parity";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PARITY GAP: Xrm.Navigation is missing from the standalone client", () => {
  it("the native side implements all four (the baseline of these gaps)", async () => {
    const { native } = bothSides();
    await expect(
      native.xrm.Navigation.openAlertDialog({ text: "Hi", confirmButtonLabel: "OK" }),
    ).resolves.toBeDefined();
    await expect(native.xrm.Navigation.openErrorDialog({ message: "Oops" })).resolves.toBeDefined();
    await expect(native.xrm.Navigation.openForm({ entityName: "account" })).resolves.toBeDefined();
    await expect(
      native.xrm.Navigation.navigateTo({ pageType: "webresource", webresourceName: "x" }, { target: 1 }),
    ).resolves.toBeDefined();
  });

  it.fails("PARITY GAP: standalone Xrm.Navigation.openAlertDialog is missing", async () => {
    const { standalone } = bothSides();
    await expect(standalone.xrm.Navigation.openAlertDialog({ text: "Hi" })).resolves.toBeDefined();
  });

  it.fails("PARITY GAP: standalone Xrm.Navigation.openErrorDialog is missing", async () => {
    const { standalone } = bothSides();
    await expect(standalone.xrm.Navigation.openErrorDialog({ message: "Oops" })).resolves.toBeDefined();
  });

  it.fails("PARITY GAP: standalone Xrm.Navigation.openForm is missing", async () => {
    const { standalone } = bothSides();
    await expect(standalone.xrm.Navigation.openForm({ entityName: "account" })).resolves.toBeDefined();
  });

  it.fails("PARITY GAP: standalone Xrm.Navigation.navigateTo is missing", async () => {
    const { standalone } = bothSides();
    const page = { pageType: "webresource", webresourceName: "x" } as const;
    await expect(standalone.xrm.Navigation.navigateTo(page, { target: 1 })).resolves.toBeDefined();
  });
});
