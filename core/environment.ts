/**
 * @file environment.ts
 * @description Tells non-production environments (dev, test, local preview) from production,
 * to show test tools only where they are safe.
 */

import { getXrm } from "./xrm";

/**
 * Which hosts and words mark an environment as non-production (the defaults suit the usual dev and test names).
 */
export interface EnvironmentRules {
  /** Words in the org host or unique name that mark a non-production org ("dev", "uat"). */
  keywords: string[];
  /** Host names that are always non-production (the local preview). */
  hostNames: string[];
}

export const defaultEnvironmentRules: EnvironmentRules = {
  keywords: ["dev", "test", "tst", "uat", "qa", "sandbox", "sbx", "preview"],
  hostNames: ["localhost", "127.0.0.1"],
};

/**
 * True for a non-production org. Matches whole words of the host and org unique name, so
 * "contoso-dev2" matches "dev" but "devonshire" does not. Fails closed: any error means
 * production.
 */
export function isNonProduction(rules: EnvironmentRules = defaultEnvironmentRules): boolean {
  try {
    const context = getXrm().Utility.getGlobalContext();
    const host = new URL(context.getClientUrl()).hostname.toLowerCase();
    if (rules.hostNames.map((h) => h.toLowerCase()).includes(host)) return true;

    const uniqueName = context.organizationSettings.uniqueName.toLowerCase();
    // Split into words and drop trailing digits so "dev2" or "uat01" still match
    const words = new Set(`${host}.${uniqueName}`.split(/[-_.]/).map((word) => word.replace(/\d+$/, "")));
    return rules.keywords.some((keyword) => words.has(keyword));
  } catch (error) {
    console.warn("environment: detection failed, assuming production:", error);
    return false;
  }
}
