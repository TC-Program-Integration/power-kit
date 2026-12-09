# @tc-program-integration/power-kit

[![npm version](https://img.shields.io/npm/v/@tc-program-integration/power-kit.svg)](https://www.npmjs.com/package/@tc-program-integration/power-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/TC-Program-Integration/power-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/TC-Program-Integration/power-kit/actions/workflows/ci.yml)

TypeScript **Core API**, bilingual (English / French) **React 19 UI kit**, and declarative **Dataverse Schema DSL** for Power Platform model-driven web resources.

| Export path | What it is | Runtime dependencies |
|---|---|---|
| `@tc-program-integration/power-kit/core` | `Xrm` context helpers, Dataverse Web API, metadata cache, batch writes with rollback, record dialogs (no React) | Browser / Dataverse (`Xrm`) |
| `@tc-program-integration/power-kit/ui` | Accessible, Fluent-aligned bilingual React form fields, `SaveBar`, `DataTable`, `Chart`, dialogs, `SchedulerCalendar`, `TeamGrid` | React 19 + optional `chart.js` / `react-big-calendar` |
| `@tc-program-integration/power-kit/schema-dsl` | Declarative TypeScript builders for Dataverse tables, columns, choices, relationships, and `dist/schema.json` serialization | None (zero Xrm, zero React, zero Node runtime deps) |

`@tc-program-integration/power-kit` ships uncompiled TypeScript and per-component CSS stylesheets (`"sideEffects": ["**/*.css"]`), so `esbuild` or `Vite` bundles **only** the components and styles your web resource imports.

## Two ways to adopt

- **Standalone in any project (npm)**: Install `@tc-program-integration/power-kit` into an existing TypeScript / React / Vite / esbuild repository and import directly from the package exports (zero bundler aliases or starter repo required). See the runnable examples under [`examples/`](examples/).
- **Turnkey project template**: Start a complete Power Platform workspace (React dialogs, local mock Dataverse preview, Playwright & Vitest test harness, Schema-as-Code, and Python cloud flows) from [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter). Projects created from the starter use short aliases (`@core`, `@ui`, `@schema-dsl`) mapped in `tsconfig.json`.

## Quick install

Requires **Node.js `>=24 <25`**. Install only the peer dependencies your pages use (`react`/`react-dom` for UI pages, `chart.js` for `<Chart />`, `react-big-calendar` for `<SchedulerCalendar />`, `@types/xrm` for `Xrm` types):

```bash
# Full UI + Dataverse types
pnpm add @tc-program-integration/power-kit react react-dom
pnpm add -D typescript esbuild @types/react @types/react-dom @types/xrm

# Core Web API only (zero React) or Schema DSL only
pnpm add @tc-program-integration/power-kit
pnpm add -D typescript esbuild @types/xrm
```

```ts
import { createThen, openRecordDialog } from "@tc-program-integration/power-kit/core";
import { Field, FormContext, Page, SaveBar, mountPage, text, useSaveBar } from "@tc-program-integration/power-kit/ui";
import { defineProject, defineSchema, serialize, table, text as schemaText } from "@tc-program-integration/power-kit/schema-dsl";
```

## Documentation

Official documentation (English & Français): **https://tc-program-integration.github.io/docs/tools/libraries/power-kit/**

- [Overview & comparison](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/)
- [Install & bundler setup](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/getting-started/)
- [Interactive UI showcase & gallery](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/showcase/)
- [Recipes & patterns](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/recipes/)
- [Core API](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/core-api/)
- [UI: forms, layout & feedback](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-forms-and-layout/)
- [UI: data, charts, dialogs & icons](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-data-and-dialogs/)
- [UI: scheduler & team grid](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-scheduler/)
- [Bilingual i18n, theming & accessibility](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/theming-and-accessibility/)
- [Schema DSL](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/schema-dsl/)
- [FAQ & troubleshooting](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/faq-and-troubleshooting/)
- [Testing & contributing](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/testing-and-contributing/)
- [En français : Documentation officielle](https://tc-program-integration.github.io/docs/fr/tools/libraries/power-kit/)

Companion Python library for Power Automate cloud flows as code: [`power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit).

## Developing `power-kit`

Needs Node 24 and pnpm:

```bash
pnpm install
pnpm check        # Prettier, ESLint (JSDoc + jsx-a11y + react-hooks), TypeScript, Vitest coverage
```

Tests live in `test/`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Maintainer release checklist

```bash
pnpm version patch     # or minor: bumps package.json, commits, and tags
git push --follow-tags # CI checks, then publishes to npm via OIDC trusted publishing
```

## History

This package was extracted from [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) at `v2.4.0`; `flowkit` moved into [`TC-Program-Integration/power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) at `v2.5.0`.

## License

MIT. See [LICENSE](LICENSE).
