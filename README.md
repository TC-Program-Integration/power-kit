# power-kit

The shared kit of the Power Platform starter, as two public packages:

| Package | Registry | What it is | Source |
| --- | --- | --- | --- |
| `@tc-program-integration/power-kit` | npm | The core (`@core`: Xrm, Web API, metadata, dialogs, saving with rollback), the bilingual React UI kit (`@ui`) and the schema builders (`@schema-dsl`), as TypeScript source and CSS | [`packages/power-kit`](packages/power-kit) |
| `power-flowkit` | PyPI | flowkit: Power Automate cloud flows written in Python, checked and packaged as a Dataverse solution (imported as `flowkit`) | [`packages/flowkit`](packages/flowkit) |

Projects made from the starter get both: `pnpm kit:update` sets the versions the starter uses, and `pnpm install` /
`uv sync` fetch them. The guide: https://tc-program-integration.github.io/docs/guide/

## Work on it

Needs Node 24, pnpm and uv.

```powershell
pnpm install
uv sync
pnpm check        # format, lint, types, tests with coverage (web); Black, Ruff, Pyright, tests (Python)
```

Tests are in `test/` (the web package) and `packages/flowkit/tests/`. The rules are the guide's
[conventions](https://tc-program-integration.github.io/docs/guide/8-reference/project/conventions/): a doc comment on
every function, no file over 175 lines, the core free of React. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Release

Both packages share one version and one tag:

```powershell
pnpm version patch     # or minor: sets the version in both packages, commits and tags
git push --follow-tags # the Publish workflow checks, then publishes to npm and PyPI
```

Publishing uses trusted publishing (no stored token). A published version cannot be changed: a fix is a new version.

## History

This repository starts at version 2.4.0. Earlier history of the code is in the starter's private repository.

## License

MIT. See [LICENSE](LICENSE).
