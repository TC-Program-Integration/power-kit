# @tc-program-integration/power-kit

The shared web kit of the Power Platform starter, for model-driven app web resources:

| Folder        | What it is                                                                                   | Imported as   |
| ------------- | -------------------------------------------------------------------------------------------- | ------------- |
| `core/`       | Xrm, the Web API, metadata, dialogs, saving with rollback (no React)                         | `@core`       |
| `ui/`         | The bilingual (English / French) React form kit: fields, layout, save bar, tables, scheduler | `@ui`         |
| `schema-dsl/` | The builders that describe Dataverse tables as code                                          | `@schema-dsl` |

It ships TypeScript source and CSS, not compiled JavaScript: a project made from the starter bundles it with
esbuild (each component's stylesheet goes into the page's `page.css`) and type-checks it with the kit's
`tsconfig.json`, which maps the short names above to this package.

Projects made from the starter get it with the rest of the kit (`pnpm kit:update`). The flows' library, flowkit, is
its own package: [power-flowkit](https://github.com/TC-Program-Integration/power-flowkit).

## Documentation

Official documentation: **https://tc-program-integration.github.io/docs/tools/libraries/power-kit/**

- [Overview](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/)
- [Install & bundler setup](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/getting-started/)
- [Core API (`@core`)](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/core-api/)
- [UI: forms, layout & feedback](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-forms-and-layout/)
- [UI: data, charts, dialogs & icons](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-data-and-dialogs/)
- [UI: scheduler & team grid](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-scheduler/)
- [Bilingual i18n, theming & accessibility](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/theming-and-accessibility/)
- [Schema DSL (`@schema-dsl`)](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/schema-dsl/)
- [Testing & contributing](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/testing-and-contributing/)
- [En français : Documentation officielle](https://tc-program-integration.github.io/docs/fr/tools/libraries/power-kit/)

## Work on it

Needs Node 24 and pnpm.

```powershell
pnpm install
pnpm check        # format, lint, types, tests with coverage
```

The tests are in `test/`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Release

```powershell
pnpm version patch     # or minor: sets the version in package.json, commits and tags
git push --follow-tags # the Publish workflow checks, then publishes to npm
```

Publishing uses trusted publishing (no stored token). A published version cannot be changed: a fix is a new version.

## History

This repository starts at version 2.4.0; until 2.5.0 it also held flowkit, now in its own repository. Earlier
history is in the starter's private repository.

## License

MIT. See [LICENSE](LICENSE).
