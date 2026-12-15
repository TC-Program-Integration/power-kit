# Contributing to `@tc-program-integration/power-kit`

Contributions from external developers and teams are welcome.

## Development workflow

1. Fork or branch from `main` (for example `feat/my-feature` or `fix/issue-name`).
2. Install dependencies with Node 22 or newer (`.nvmrc` pins 24, the version CI treats as primary; CI also runs 22 and 26) and pnpm:
   ```bash
   pnpm install
   ```
3. Make your changes in `core/`, `ui/`, or `schema-dsl/` alongside unit/component tests in `test/unit/`.
4. Run the full verification suite before opening a pull request:
   ```bash
   pnpm check
   ```
   (`pnpm check` runs Prettier, ESLint, `tsc --noEmit` on source and test projects, and Vitest with coverage thresholds.)
5. Add a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md) for any change people using the package would notice.
6. Open a pull request into `main`. CI runs the same `pnpm check` pipeline and tests `pnpm pack`.

## Code & module conventions

- **Strict layer boundaries**:
  - `core/` must stay free of React and `ui/`.
  - `ui/` imports core helpers via relative paths (`../../core`), never requiring consumers to set custom path aliases.
  - `schema-dsl/` must stay free of `Xrm`, React, `ui/`, and Node runtime imports (`fs`, `path`, etc.).
- **Documentation comments**: Every function, class, method, interface, and type alias requires a JSDoc description comment (`eslint-plugin-jsdoc` enforces this without JSDoc type annotations).
- **File size**: Source and test files are kept at **175 lines or fewer** (`test/unit/file-length.test.ts` checks this in CI) — split cohesive helpers into focused modules.
- **No inline HTML strings or inline style props**: Markup uses JSX and styles live in sibling `.css` files (`test/unit/conventions.test.ts`).
- **Accessibility & bilingual UI**: Interactive components must satisfy `eslint-plugin-jsx-a11y`, preserve `--pp-*` theme/contrast tokens, and keep English/French UI strings in sync.
- **Standalone vs native `Xrm`**: `core/standaloneClient.ts` reimplements part of `Xrm` for pages without a parent `Xrm`. When a core or UI feature calls a new `Xrm` operation, add it to the standalone client and a scenario to `test/unit/core/parity-*.test.ts` (`bothSides()` in `test/helpers/parity.ts` runs one scenario against both and compares results and writes). Operations the standalone client lacks are listed in `parity-gaps.test.ts` with `it.fails`; when you implement one, that test starts failing, so turn it into a normal parity test.
- **Accessibility tests**: new UI components get an axe-core check (`expectNoA11yViolations` in `test/helpers/axe.ts`, see `test/unit/ui/a11y.test.tsx`) in English and French. `color-contrast` and `region` are disabled there because jsdom cannot evaluate them.
- **`dist/schema.json` contract**: `test/fixtures/schema/minimal.json` and `full.json` are hashed (`HASH`) and copied into the Schema as Code plugin's checks. Changing them means a coordinated change with the plugin and a `FORMAT_VERSION` decision. Opt-in output (forms and views, `test/fixtures/schema/forms-views.json`) is deliberately outside the hash.- **No tenant-specific data**: Never commit tenant URLs, publisher names, GUIDs, tokens, or emails.

See the full [Testing & contributing guide](https://tc-program-integration.github.io/docs/tools/libraries/power-kit/testing-and-contributing/) for `window.Xrm` and `chart.js` test helpers.
