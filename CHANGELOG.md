# Changelog

All notable changes to `@tc-program-integration/power-kit` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.8.1] - 2026-12-23

### Changed

- `defaultPreferences.theme` is `"light"` (was `"system"`), so pages and dialogs match Power Apps, which stays light when
  the device is in dark mode. `"system"` still follows the device when the user chooses it.

## [2.8.0] - 2026-12-23

### Added

- UI tokens: `--pp-border-subtle` (row dividers and card hairlines) and `--pp-border-neutral` (the outline of a neutral
  button), with dark and high contrast values.
- UI layout: `<Page chrome="dialog">` for a page shown in a Dataverse dialog (the heading is kept for screen readers,
  the body fills the dialog at a fixed 14px scale, and the dialog's background is used), `<Page footer>` for an action
  bar at the bottom (it stays visible while the content scrolls in a dialog; in a dialog `titleActions` move to its left
  end), and the `PageChrome` type.
- UI feedback: `<Spinner block>` centres the ring and its label in a column, as the whole body of a page that is loading.
- UI button: `.pp-outline-accent` gives a button the former blue-outlined secondary look, for the rare accent action.

### Changed

- `<Button variant="secondary">` (`.pp-secondary`) is a neutral white button with a grey outline and dark text, as in the
  model-driven app's dialogs; only the primary is filled with the accent. Buttons use the 14px text size (was 13px).
  Use `pp-outline-accent` for the old blue outline. `.pp-icon-only` is a square of the target size with a 16px icon.
- `<Alert>` is a Fluent message bar: a tinted fill with a 1px hairline in a lighter shade of its colour, 4px radius, no
  left stripe, and a leading 16px status icon per kind (info, warning, error, success). Roles and actions are unchanged.
- The language switch is a link-style button: no border, the accent colour, and an underline on hover.

## [2.7.0] - 2026-12-15

### Added

- UI tokens & themes: fluid type scale (`--pp-text-xs`..`--pp-text-2xl`, `--pp-leading-tight`, `--pp-leading`,
  `--pp-weight-strong`), shape & elevation tokens (`--pp-radius-sm/md/lg/pill`, `--pp-shadow-card/raised/overlay`),
  `--pp-page-bg`, semantic `--pp-info` plus 12% tint helpers (`--pp-*-tint`), `--pp-focus-ring-*` tokens with a
  zero-specificity `:where(...):focus-visible` default, and Windows `@media (forced-colors: active)` boundaries
  across light, dark, high contrast, and dark + high contrast themes.
- UI layout & utilities: `<Card>` (`.pp-card`), `<Page background="app">` (`.pp-page-bg`), `<VisuallyHidden>`,
  `.pp-sr-only`, `.pp-truncate`, `.pp-wrap-anywhere`, `.pp-stagger`, `.pp-skeleton`, `DIALOG_BELOW`, and `TABLE_BELOW`.
- UI feedback & async: `<Button>` optional `id`, `variant` (`"primary" | "secondary" | "danger" | "link" | "subtle"`),
  `icon`, `iconOnly`, `busy`, `type`, and WCAG-compliant disabled labels; `<Alert>` `action`, `onDismiss`, `details`,
  and `info` semantic styling; `<Badge tone="info">`; `<EmptyState>`; `<LoadingState>` and `Spinner` `size`/`delay`;
  and `useAsync(load, deps)`.
- UI tests: WCAG 2.2 AA contrast verification across all four themes (`test/unit/ui/contrast.test.ts`),
  component/axe checks, `useAsync` race-condition tests, and responsive/motion/forced-colors CSS assertions.

### Changed

- Migrated all kit component and scheduler stylesheets onto `--pp-text-*`, `--pp-radius-*`, `--pp-shadow-*`, and
  `--pp-fast/base/slow` + `--pp-ease` motion tokens (preserving `--sc-text-*` aliases for scheduler consumers).
- Expanded coarse-pointer `--pp-target` (44px) coverage to checkboxes, switches, segmented items, dialog/toast
  dismiss buttons, record-picker results, table sort buttons, and scheduler controls, and constrained overlay widths
  for 320px viewports.

## [2.6.0] - 2026-12-15

### Added

- Core: `standaloneNavigation()` (`core/standaloneNavigation.ts`) and `<StandaloneDialogHost />` close all four
  standalone `Xrm.Navigation` parity gaps (`openAlertDialog`, `openErrorDialog`, `openForm`, `navigateTo`).
- Core: `fetchWithRetry()` & `parseRetryAfter()` (`core/fetchRetry.ts`) honor Dataverse HTTP 429 / 503 `Retry-After`
  headers and `AbortSignal` across `getJson()` and `standaloneClient()`.
- Core: `disassociate()`, `deleteRecord()`, batch `associate`/`disassociate` operations, `retrieveAllRecords()`
  server-driven `@odata.nextLink` pagination, `uploadFileColumn()` / `downloadFileColumn()` / `deleteFileColumn()`,
  and `executeAction()` / `executeFunction()` for Custom APIs, Actions, and Functions.
- UI: `useFormState()` hook, `useSaveBar().markDirty()`, `LookupField`, multi-select `RecordPicker`, `DateTimeField`,
  `SwitchField`, `MultiSelectField`, `FileUploadField`, `ToastRegion` / `useToast()`, `DataTable` indeterminate
  Select All / controlled sort / loading state, and `toCsv()` bilingual CSV export.
- UI: expanded `axe-core` accessibility tests (`test/unit/ui/a11y-widgets.test.tsx`) in English and French.
- Schema DSL: `generateTypes()`, `RecordOf<T>` / `PayloadOf<T>`, column-level security (`isSecured`), view `queryType`
  & `filter` conditions, and `diffSchemas()` / `formatDiff()`.
- Packaging: subpath exports `./ui/chart`, `./ui/scheduler`, and `./preview` (exposing `tools/preview/`).
- Schema DSL: `form()` (forms, solution component type 60) and `view()` (public views, type 26) builders, and the
  `forms` and `views` options of `defineSchema()`. `validate()` checks that each belongs to a table listed in the schema,
  that its columns exist, names (publisher prefix, length, duplicates), bilingual texts, empty tabs, sections and
  views, view column widths, and at most one default view per table.
- Schema DSL: `serialize(schema, generatedBy, { formsAndViews: true })` writes top-level `forms` and `views`. It is
  **off by default**: the default output and `FORMAT_VERSION` (`1`) are unchanged, so the Schema as Code plugin
  keeps reading the same contract. Whether the plugin accepts the extra keys has not been verified.
- Tests: native-vs-standalone `Xrm` parity tests (`test/unit/core/parity-*.test.ts`). Four standalone gaps are recorded
  as `it.fails` tests: `Xrm.Navigation.openAlertDialog`, `openErrorDialog`, `openForm` and `navigateTo`.
- Tests: axe-core accessibility checks of `DataTable`, `SaveBar` and `TextField` in English and French
  (`axe-core` is a new dev dependency).

### Changed

- `engines.node` is now `>=22` (was `>=24 <25`), so Node 26 is allowed. Node 20 is end of life.
- CI runs `pnpm check` on Node 22, 24 and 26; the package is packed once, on Node 24. `.nvmrc` stays on 24.

[Unreleased]: https://github.com/TC-Program-Integration/power-kit/compare/v2.7.0...HEAD
[2.7.0]: https://github.com/TC-Program-Integration/power-kit/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/TC-Program-Integration/power-kit/compare/v2.5.2...v2.6.0