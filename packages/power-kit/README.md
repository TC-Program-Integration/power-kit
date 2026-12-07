# @tc-program-integration/power-kit

The shared web kit of the Power Platform starter, for model-driven app web resources:

| Folder        | What it is                                                                                  | Imported as    |
| ------------- | ------------------------------------------------------------------------------------------- | -------------- |
| `core/`       | Xrm, the Web API, metadata, dialogs, saving with rollback (no React)                        | `@core`        |
| `ui/`         | The bilingual (English / French) React form kit: fields, layout, save bar, tables, scheduler | `@ui`          |
| `schema-dsl/` | The builders that describe Dataverse tables as code                                         | `@schema-dsl`  |

It ships TypeScript source and CSS, not compiled JavaScript: a project made from the starter bundles it with
esbuild (each component's stylesheet goes into the page's `page.css`) and type-checks it with the kit's
`tsconfig.json`, which maps the short names above to this package.

Projects get it with the rest of the kit (`pnpm kit:update`) and update it with `pnpm up`. A change to it is a pull
request to `packages/power-kit` in https://github.com/TC-Program-Integration/power-kit.

Guide: https://tc-program-integration.github.io/docs/guide/
