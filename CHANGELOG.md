# Changelog

All notable changes to `@tc-program-integration/power-kit` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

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

[Unreleased]: https://github.com/TC-Program-Integration/power-kit/compare/v2.5.2...HEAD