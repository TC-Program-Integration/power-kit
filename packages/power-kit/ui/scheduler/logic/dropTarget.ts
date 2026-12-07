/**
 * @file dropTarget.ts
 * @description Finds which person's block a drop landed in. The library reports the person only for
 * drops on the hour grid, which this calendar hides; for the all-day rows it reports none, so the
 * drop's DOM target is read instead. No React here.
 */

/** The attribute the person header carries (see ResourceHeader). */
export const RESOURCE_ATTRIBUTE = "data-resource-id";

/** The id of the person whose block contains `target`, or undefined when it is not inside a person block. */
export function resourceIdAt(target: EventTarget | null): string | undefined {
  if (!(target instanceof Element)) return undefined;
  const block = target.closest(".rbc-time-header-content");
  return block?.querySelector(`[${RESOURCE_ATTRIBUTE}]`)?.getAttribute(RESOURCE_ATTRIBUTE) ?? undefined;
}
