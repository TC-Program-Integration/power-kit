/**
 * @file standaloneNavigation.ts
 * @description Implements Xrm.Navigation for standalone pages without a parent model-driven Xrm.
 * Alert and error dialogs bridge to a React host via a cancelable DOM event (like standaloneLookup),
 * keeping core free of React; openForm and navigateTo build model-driven URLs.
 */

import { cleanGuid } from "./xrm";

/** A dialog request sent from the standalone client to the mounted StandaloneDialogHost. */
export interface StandaloneDialog {
  kind: "alert" | "error";
  title?: string;
  text: string;
  details?: string;
  confirmButtonLabel?: string;
  resolve: (result: { confirmed: boolean }) => void;
}

/** The DOM event name carrying a StandaloneDialog from the standalone client to the mounted host. */
export const standaloneDialogEvent = "standalone-navigation-dialog";

/** Dispatches a standalone dialog request to the mounted host, rejecting clearly when none is mounted. */
export function openStandaloneDialog(options: Omit<StandaloneDialog, "resolve">): Promise<{ confirmed: boolean }> {
  return new Promise((resolve, reject) => {
    const event = new CustomEvent<StandaloneDialog>(standaloneDialogEvent, {
      cancelable: true,
      detail: { ...options, resolve },
    });
    document.dispatchEvent(event);
    if (!event.defaultPrevented) {
      reject(new Error("The standalone dialog host is not available. Mount the page with mountPage()."));
    }
  });
}

/** Builds a Dataverse URL for a navigateTo page input. */
function targetUrl(clientUrl: string, pageInput: Record<string, unknown>): string {
  const base = clientUrl.replace(/\/$/, "");
  const type = pageInput.pageType;
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  if (type === "webresource") {
    const name = text(pageInput.webresourceName);
    const rawData = text(pageInput.data);
    const data = rawData ? `?data=${encodeURIComponent(rawData)}` : "";
    return `${base}/WebResources/${encodeURI(name)}${data}`;
  }
  if (type === "entityrecord") {
    const params = new URLSearchParams({ pagetype: "entityrecord", etn: text(pageInput.entityName) });
    const entityId = text(pageInput.entityId);
    if (entityId) params.set("id", cleanGuid(entityId));
    return `${base}/main.aspx?${params.toString()}`;
  }
  if (type === "entitylist") {
    const params = new URLSearchParams({ pagetype: "entitylist", etn: text(pageInput.entityName) });
    const viewId = text(pageInput.viewId);
    if (viewId) params.set("viewid", cleanGuid(viewId));
    return `${base}/main.aspx?${params.toString()}`;
  }
  return base;
}

/** Creates the standalone Xrm.Navigation implementation for pages without a parent Xrm. */
export function standaloneNavigation(context: Xrm.GlobalContext): Xrm.Navigation {
  const clientUrl = context.getClientUrl().replace(/\/$/, "");
  return {
    openAlertDialog: (alertStrings: Xrm.Navigation.AlertStrings) =>
      openStandaloneDialog({
        kind: "alert",
        title: alertStrings.title,
        text: alertStrings.text,
        confirmButtonLabel: alertStrings.confirmButtonLabel,
      }),
    openErrorDialog: (errorOptions: Xrm.Navigation.ErrorDialogOptions) =>
      openStandaloneDialog({
        kind: "error",
        text: errorOptions.message ?? "An error occurred.",
        details: errorOptions.details,
      }),
    openForm: (entityFormOptions: Xrm.Navigation.EntityFormOptions) => {
      const params = new URLSearchParams({ pagetype: "entityrecord", etn: entityFormOptions.entityName ?? "" });
      if (entityFormOptions.entityId) params.set("id", cleanGuid(entityFormOptions.entityId));
      const url = `${clientUrl}/main.aspx?${params.toString()}`;
      const target = entityFormOptions.openInNewWindow ? "_blank" : "_self";
      window.open(url, target, target === "_blank" ? "noopener,noreferrer" : undefined);
      return Promise.resolve({ savedEntityReference: [] });
    },
    navigateTo: (pageInput: Record<string, unknown>, navigationOptions?: { target?: number }) => {
      const url = targetUrl(clientUrl, pageInput);
      const target = navigationOptions?.target === 2 ? "_blank" : "_self";
      window.open(url, target, target === "_blank" ? "noopener,noreferrer" : undefined);
      return Promise.resolve({ url });
    },
  } as unknown as Xrm.Navigation;
}
