# @tc-program-integration/power-kit

[![npm version](https://img.shields.io/npm/v/@tc-program-integration/power-kit.svg)](https://www.npmjs.com/package/@tc-program-integration/power-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/TC-Program-Integration/power-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/TC-Program-Integration/power-kit/actions/workflows/ci.yml)

TypeScript **Core API**, bilingual (English / French) **React 19 UI kit**, and declarative **Dataverse Schema DSL** for Power Platform model-driven web resources.

| Export path | What it is | Runtime dependencies |
|---|---|---|
| `@tc-program-integration/power-kit/core` | `Xrm` context helpers, Dataverse Web API, metadata cache, batch writes with rollback, record dialogs (no React) | Browser / Dataverse (`Xrm`) |
| `@tc-program-integration/power-kit/ui` | Accessible, Fluent-aligned bilingual React form fields, `useFormState`, `useAsync`, `SaveBar`, `Card`, `EmptyState`, `LoadingState`, `VisuallyHidden`, `DataTable`, `ToastRegion`, `Chart`, dialogs, `SchedulerCalendar`, `TeamGrid` (dedicated `./ui/chart` and `./ui/scheduler` subpaths also available) | React 19 + optional `chart.js` / `react-big-calendar` |
| `@tc-program-integration/power-kit/schema-dsl` | Declarative TypeScript builders for Dataverse tables, columns, choices, relationships, forms and views, `dist/schema.json` serialization, `generateTypes()`, and `diffSchemas()` | None (zero Xrm, zero React, zero Node runtime deps) |
| `@tc-program-integration/power-kit/preview` | Local mock Dataverse preview scripts (`previewScripts`) for standalone testing and local previews | None |

`@tc-program-integration/power-kit` ships uncompiled TypeScript and per-component CSS stylesheets (`"sideEffects": ["**/*.css"]`), so `esbuild` or `Vite` bundles **only** the components and styles your web resource imports.

## Two ways to adopt

- **Standalone in any project (npm)**: Install `@tc-program-integration/power-kit` into an existing TypeScript / React / Vite / esbuild repository and import directly from the package exports (zero bundler aliases or starter repo required). See the runnable examples under [`examples/`](examples/).
- **Turnkey project template**: Start a complete Power Platform workspace (React dialogs, local mock Dataverse preview, Playwright & Vitest test harness, Schema-as-Code, and Python cloud flows) from [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter). Projects created from the starter use short aliases (`@core`, `@ui`, `@schema-dsl`) mapped in `tsconfig.json`.

## Quick install

Requires **Node.js `>=22`** (CI tests 22, 24 and 26; `.nvmrc` pins 24). Install only the peer dependencies your pages use (`react`/`react-dom` for UI pages, `chart.js` for `<Chart />`, `react-big-calendar` for `<SchedulerCalendar />`, `@types/xrm` for `Xrm` types):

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

## Schema DSL: forms and views (opt-in output)

`form()` (solution component type 60) and `view()` (type 26) describe a table's forms and public views in TypeScript. Columns are named by the table's code names (`"primary"` is the primary column), and `validate()` checks that each form and view belongs to a table of the schema, that its columns exist, and that names, texts and default views are correct.

```ts
import { defineSchema, form, serialize, view } from "@tc-program-integration/power-kit/schema-dsl";

const Main = form("ct_RequestMain", {
  table: Request,
  display: { en: "Request", fr: "Demande" },
  tabs: [{ display: { en: "General", fr: "Général" }, sections: [{ display: { en: "Identity", fr: "Identité" }, columns: ["primary", "dueDate"] }] }],
});
const Open = view("ct_OpenRequests", { table: Request, display: { en: "Open requests", fr: "Demandes ouvertes" }, columns: ["primary", { column: "dueDate", width: 120 }], isDefault: true });

const schema = defineSchema(project, { tables: [Request], forms: [Main], views: [Open] });
serialize(schema, "my-kit-version"); // unchanged contract: no forms or views
serialize(schema, "my-kit-version", { formsAndViews: true }); // adds top-level `forms` and `views`
```

Forms and views are **not written by default**. The `dist/schema.json` contract is read by the Schema as Code plugin, whose format is not publicly documented, so `FORMAT_VERSION` stays `1` and the default output is byte-for-byte what it was. With `formsAndViews: true`, `forms` and `views` are added as new top-level lists (no ids: the plugin derives them from the project id and schema name). Check that your plugin version accepts them before turning the option on; making them the default is a `FORMAT_VERSION` bump to decide together with the plugin.
## UI Design Tokens

New design tokens added across `ui/tokens.css`, `ui/theme/theme.css`, and `ui/motion/motion-utilities.css` (all four themes preserve WCAG 2.2 AA contrast ratios):

| Token | Light | Dark | High contrast (Light / Dark) | Purpose |
|---|---|---|---|---|
| `--pp-text-xs` | `calc(12 / 14 * 1rem)` | inherits | inherits | Meta text, hints, badges, table card labels (min 12px floor) |
| `--pp-text-sm` | `calc(13 / 14 * 1rem)` | inherits | inherits | Secondary copy, buttons, segmented wrapper, file names |
| `--pp-text-md` | `1rem` | inherits | inherits | Body text (`14px` at `360px` to `16px` at `1920px`) |
| `--pp-text-lg` | `calc(16 / 14 * 1rem)` | inherits | inherits | Card titles, dialog headings, section legends |
| `--pp-text-xl` | `calc(20 / 14 * 1rem)` | inherits | inherits | Page headings, scheduler range heading |
| `--pp-text-2xl` | `calc(24 / 14 * 1rem)` | inherits | inherits | Home page hero heading |
| `--pp-leading-tight` | `1.25` | inherits | inherits | Headings line-height |
| `--pp-leading` | `1.5` | inherits | inherits | Body text line-height |
| `--pp-weight-strong` | `600` | inherits | inherits | Headings, labels, active controls |
| `--pp-radius-sm` / `md` / `lg` / `pill` | `4px` / `6px` / `8px` / `999px` | inherits | inherits | Corner radii for inputs, menus/dialogs, cards, badges/pills |
| `--pp-shadow-card` | Fluent shadow 2 (`0 0 2px rgb(0 0 0 / 12%), 0 2px 4px rgb(0 0 0 / 14%)`) | `1px text@16% + 0 2px 6px rgb(0 0 0 / 45%)` | `0 0 0 1px var(--pp-border)` | Elevated surface cards (`Card`, `.pp-card`) |
| `--pp-shadow-raised` | `0 4px 16px rgb(0 0 0 / 18%)` | `1px text@16% + 0 6px 20px rgb(0 0 0 / 55%)` | `0 0 0 1px var(--pp-border)` | Menus, popovers, toasts |
| `--pp-shadow-overlay` | `0 8px 32px rgb(0 0 0 / 30%)` | `1px text@20% + 0 10px 32px rgb(0 0 0 / 65%)` | `0 0 0 2px var(--pp-border)` | Modal dialogs and record pickers |
| `--pp-page-bg` | `color-mix(in srgb, var(--pp-text) 4%, var(--pp-surface))` | `color-mix(in srgb, #000000 40%, var(--pp-surface))` | `var(--pp-surface-alt)` | Subtle app page background behind `Card` surfaces (`Page background="app"`, `.pp-page-bg`) |
| `--pp-info` | `#005a9e` | `#62abf5` | `#004578` / `#82c6ff` | Neutral informational status (`Alert kind="info"`, `Badge tone="info"`, info toasts) |
| `--pp-accent-tint`, `--pp-error-tint`, `--pp-success-tint`, `--pp-warning-tint`, `--pp-info-tint` | `color-mix(in srgb, <colour> 12%, var(--pp-surface))` | auto via theme vars | auto via theme vars (+ 1px border on alerts) | Accessible soft surface fill for alerts, badges, and button hover states |
| `--pp-focus-ring-width` / `-offset` / `-colour` | `2px` / `2px` / `var(--pp-accent)` | auto via theme vars | auto via theme vars | Shared low-specificity `:where(...):focus-visible` ring tokens |
| `--pp-stagger-step` | `40ms` | inherits | inherits | Delay step for `.pp-stagger > *` children 1–6 (0s when reduced/off) |

Additional utilities & primitives: `.pp-sr-only` / `<VisuallyHidden>`, `.pp-truncate`, `.pp-wrap-anywhere`, `.pp-skeleton`, `.pp-stagger`, `<Card>`, `<EmptyState>`, `<LoadingState>`, `useAsync()`, `Button` (`variant`, `icon`, `iconOnly`, `busy`, optional `id`, `type`), `Alert` (`action`, `onDismiss`, `details`), `Badge` (`tone="info"`), and `DIALOG_BELOW` / `TABLE_BELOW` form-factor constants.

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

Needs Node 22 or newer (24 recommended, see `.nvmrc`) and pnpm:

```bash
pnpm install
pnpm check        # Prettier, ESLint (JSDoc + jsx-a11y + react-hooks), TypeScript, Vitest coverage
```

Tests live in `test/`: Xrm parity tests (native mock vs standalone client), axe-core accessibility tests, and the Schema DSL contract fixtures. See [CONTRIBUTING.md](CONTRIBUTING.md); changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Maintainer release checklist

```bash
pnpm version patch     # or minor: bumps package.json, commits, and tags
git push --follow-tags # CI checks, then publishes to npm via OIDC trusted publishing
```

## History

This package was extracted from [`TC-Program-Integration/Power-Platform-Starter`](https://github.com/TC-Program-Integration/Power-Platform-Starter) at `v2.4.0`; `flowkit` moved into [`TC-Program-Integration/power-flowkit`](https://github.com/TC-Program-Integration/power-flowkit) at `v2.5.0`.

## License

MIT. See [LICENSE](LICENSE).
