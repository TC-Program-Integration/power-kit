/**
 * Native-vs-standalone parity tests for Xrm.Navigation: openAlertDialog, openErrorDialog,
 * openForm, and navigateTo (formerly recorded as gaps before standaloneNavigation.ts was added).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { standaloneDialogEvent, type StandaloneDialog } from "@core/standaloneNavigation";
import { bothSides } from "../../helpers/parity";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Xrm.Navigation parity between native and standalone clients", () => {
  it("supports openAlertDialog, openErrorDialog, openForm, and navigateTo on both sides", async () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    const onDialog = (event: Event) => {
      event.preventDefault();
      (event as CustomEvent<StandaloneDialog>).detail.resolve({ confirmed: true });
    };
    document.addEventListener(standaloneDialogEvent, onDialog);
    try {
      const { native, standalone } = bothSides();
      for (const side of [native, standalone]) {
        await expect(
          side.xrm.Navigation.openAlertDialog({ text: "Hi", confirmButtonLabel: "OK" }),
        ).resolves.toBeDefined();
        await expect(
          side.xrm.Navigation.openErrorDialog({ message: "Oops", details: "Detail" }),
        ).resolves.toBeDefined();
        await expect(
          side.xrm.Navigation.openForm({ entityName: "account", entityId: "{11111111-1111-1111-1111-111111111111}" }),
        ).resolves.toBeDefined();
        await expect(
          side.xrm.Navigation.navigateTo(
            { pageType: "webresource", webresourceName: "new_/page.html", data: "a=1" },
            { target: 1 },
          ),
        ).resolves.toBeDefined();
        await expect(
          side.xrm.Navigation.navigateTo(
            { pageType: "entityrecord", entityName: "account", entityId: "11111111-1111-1111-1111-111111111111" },
            { target: 2 },
          ),
        ).resolves.toBeDefined();
        await expect(
          side.xrm.Navigation.navigateTo(
            { pageType: "entitylist", entityName: "account", viewId: "22222222-2222-2222-2222-222222222222" },
            { target: 1 },
          ),
        ).resolves.toBeDefined();
      }
      expect(openSpy).toHaveBeenCalled();
    } finally {
      document.removeEventListener(standaloneDialogEvent, onDialog);
    }
  });

  it("rejects standalone alert/error dialogs clearly when no StandaloneDialogHost is mounted", async () => {
    const { standalone } = bothSides();
    await expect(standalone.xrm.Navigation.openAlertDialog({ text: "Hi" })).rejects.toThrow(/host is not available/i);
    await expect(standalone.xrm.Navigation.openErrorDialog({ message: "Oops" })).rejects.toThrow(
      /host is not available/i,
    );
  });
});
