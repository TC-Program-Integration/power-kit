/**
 * Runs axe-core on rendered output and fails the test on violations, listing each rule, its help text and the
 * offending elements.
 *
 *   const { container } = render(<DataTable … />);
 *   await expectNoA11yViolations(container);
 *
 * Two rules are off because jsdom cannot decide them, not because the kit ignores them:
 * - color-contrast: jsdom has no layout or computed colors from the kit's stylesheets.
 * - region: a component rendered alone has no page landmarks around it; the page's layout provides them.
 */
import axe from "axe-core";
import { expect } from "vitest";

const jsdomRules = { "color-contrast": { enabled: false }, region: { enabled: false } };

/** The violations as readable text, "" when there are none. */
function describeViolations(violations: axe.Result[]): string {
  return violations
    .map((v) => {
      const nodes = v.nodes.map((n) => `    ${n.target.join(" ")}\n      ${n.html}`).join("\n");
      return `${v.id} (${v.impact ?? "unknown"}): ${v.help}\n${nodes}`;
    })
    .join("\n\n");
}

/** Fails when axe finds an accessibility violation in `container`. */
export async function expectNoA11yViolations(container: Element): Promise<void> {
  const { violations } = await axe.run(container, { rules: jsdomRules });
  expect(describeViolations(violations), "accessibility violations found by axe-core").toBe("");
}
