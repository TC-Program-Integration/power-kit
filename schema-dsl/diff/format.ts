/**
 * @file format.ts
 * @description Formats a SchemaDiff as a human-readable Markdown summary for PR reviews and CI logs.
 */

import type { SchemaDiff } from "./index";

/** Formats a SchemaDiff into Markdown sections for breaking and non-breaking changes. */
export function formatDiff(diff: SchemaDiff): string {
  if (diff.breaking.length === 0 && diff.nonBreaking.length === 0) {
    return "No schema changes detected.";
  }
  const lines: string[] = [];
  if (diff.breaking.length > 0) {
    lines.push("### Breaking changes");
    for (const item of diff.breaking) lines.push(`- **${item.path}**: ${item.message}`);
  }
  if (diff.nonBreaking.length > 0) {
    if (lines.length > 0) lines.push("");
    lines.push("### Non-breaking changes");
    for (const item of diff.nonBreaking) lines.push(`- **${item.path}**: ${item.message}`);
  }
  return lines.join("\n");
}
