# Contributing

A change to the kit always takes the same road, even when only one project needs it today:

1. **Here**: change the code in `core/`, `ui/` or `schema-dsl/`, with a test in `test/unit/...`. `pnpm check` must
   pass. Open a pull request; CI runs the same checks. (A change to flowkit goes to
   [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit).)
2. **Release**: once merged, `pnpm version patch` (a fix) or `minor` (an addition), then `git push --follow-tags`.
   GitHub publishes to npm.
3. **The starter**: raise the version it uses in `package.json`. A new UI component also gets a panel in the
   starter's showcase and a row in the guide's reference.
4. **A project**: `pnpm kit:update`, then `pnpm install`; then use the change.

Never copy the code into a project or patch the installed package: the projects' boundary tests fail on both.

## Rules

- Every function, class, method, interface and type has a doc comment (Python: a docstring).
- No file is longer than 175 lines: split it into modules.
- The core is free of React and of the UI kit; the schema builders are free of Xrm, React and Node.
- Markup is JSX and styles are in `.css` files (no `style={}`, no HTML strings).
- Nothing environment-specific: this repository is public. No environment addresses, ids, names, emails or keys.

- Testing & contributing guide: https://tc-program-integration.github.io/docs/tools/libraries/power-kit/testing-and-contributing/
- Shared coding rules: https://tc-program-integration.github.io/docs/guide/8-reference/project/conventions/
