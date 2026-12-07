/**
 * @file xrm.ts
 * @description Access to the Power Apps client API (Xrm) from any web resource.
 *
 * A command library runs on the form page, where Xrm is global. A dialog or page web
 * resource runs in an iframe opened by Xrm.Navigation.navigateTo, where Xrm lives on the
 * parent frame. getXrm() works in both.
 */

import { standaloneClient } from "./standaloneClient";

/** A window that may carry either the form API or standalone web-resource context. */
interface XrmHost {
  Xrm?: typeof Xrm;
  GetGlobalContext?: () => Xrm.GlobalContext;
}
let navigationClient: typeof Xrm | undefined;

/**
 * Returns the native client when available. Navigation resources can instead use the
 * limited same-origin Web API client initialized by ClientGlobalContext.js.aspx.
 */
export function getXrm(): typeof Xrm {
  const own = (window as XrmHost).Xrm;
  if (typeof own === "object" && "WebApi" in own) return own;
  let parentXrm: typeof Xrm | undefined;
  try {
    parentXrm = (window.parent as XrmHost).Xrm;
  } catch {
    // A cross-origin parent throws on access; treat it as missing
  }
  if (parentXrm && "WebApi" in parentXrm) return parentXrm;
  const host = window as XrmHost;
  if (host.GetGlobalContext) return (navigationClient ??= standaloneClient(host.GetGlobalContext()));
  throw new Error("The Power Apps client API (Xrm) is not available. Open this page from a model-driven app.");
}

/**
 * Removes the curly braces Dataverse sometimes wraps around GUIDs and lowercases them,
 * so ids from forms, lookups and the Web API compare equal.
 */
export function cleanGuid(id: string): string {
  return id.replace(/[{}]/g, "").toLowerCase();
}

/** True when two GUIDs are the same record, whatever their braces or case. */
export function sameGuid(a: string | null | undefined, b: string | null | undefined): boolean {
  return !!a && !!b && cleanGuid(a) === cleanGuid(b);
}
