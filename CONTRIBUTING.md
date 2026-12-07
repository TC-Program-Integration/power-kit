# Contributing

A change to the kit always takes the same road, even when only one project needs it today:

1. **Here**: change the code in `packages/power-kit` (`core/`, `ui/`, `schema-dsl/`) or `packages/flowkit`, with a test
   (`test/unit/...` for the web package, `packages/flowkit/tests/...` for flowkit). `pnpm check` must pass. Open a pull
   request; CI runs the same checks.
2. **Release**: once merged, `pnpm version patch` (a fix) or `minor` (an addition), then `git push --follow-tags`.
   GitHub publishes both packages.
3. **The starter**: raise the versions it uses (`package.json`, `pyproject.toml`). A new UI component also gets a
   panel in the starter's showcase and a row in the guide's reference.
4. **A project**: `pnpm kit:update`, then `pnpm install` and `uv sync`; then use the change.

Never copy the code into a project or patch the installed package: the projects' boundary tests fail on both.

## Rules

- Every function, class, method, interface and type has a doc comment (Python: a docstring).
- No file is longer than 175 lines: split it into modules.
- The core is free of React and of the UI kit; the schema builders are free of Xrm, React and Node.
- Markup is JSX and styles are in `.css` files (no `style={}`, no HTML strings).
- Nothing environment-specific: this repository is public. No environment addresses, ids, names, emails or keys.

The full rules: https://tc-program-integration.github.io/docs/guide/8-reference/project/conventions/
