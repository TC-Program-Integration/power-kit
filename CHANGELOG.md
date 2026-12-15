# Changelog

All notable changes to `@tc-program-integration/power-kit` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/TC-Program-Integration/power-kit/compare/v2.6.0...HEAD
[2.6.0]: https://github.com/TC-Program-Integration/power-kit/compare/v2.5.2...v2.6.0