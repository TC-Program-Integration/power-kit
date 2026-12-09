# Minimal Dataverse Dialog Example

Self-contained standalone example bundling a React web resource dialog with `esbuild` using direct `@tc-program-integration/power-kit/core` and `@tc-program-integration/power-kit/ui` imports (no custom bundler alias required).

## Run

```bash
pnpm install
pnpm typecheck
pnpm build
```

Upload `index.html`, `dist/contoso_callback_page.js`, and `dist/contoso_callback_page.css` as web resources to your Power Apps solution (keeping the relative `.js` / `.css` paths side by side).
