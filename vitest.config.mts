import { defineConfig } from "vitest/config";
import path from "node:path";

/** The package's source: core/, ui/ and schema-dsl/ at the root. */
const kit = ".";

// The zone of the date tests (the scheduler's), set before the workers start: a worker cannot change it on Linux.
process.env.TZ = "America/Toronto";

/** pnpm test: the power-kit's unit tests in jsdom, against the mock Dataverse in test/helpers. */
export default defineConfig({
  // The short import names projects use, as in tsconfig.json
  resolve: {
    alias: {
      "@core": path.resolve(kit, "core"),
      "@ui": path.resolve(kit, "ui"),
      "@schema-dsl": path.resolve(kit, "schema-dsl"),
    },
  },
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "http://localhost/" } },
    include: ["test/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["test/setup.ts"],
    restoreMocks: true,
    // `pnpm check` runs coverage and the Python checks concurrently; 5s is too short under full CPU load on Windows.
    testTimeout: 15_000,
    // Builds the jsdom environment once per worker instead of once per file, while each file keeps its own context.
    pool: "vmThreads",
    // Console output (payload logs, expected warnings) is shown only for failing tests.
    silent: "passed-only",
    coverage: {
      provider: "v8",
      include: ["{core,ui,schema-dsl}/**/*.{ts,tsx}"],
      reporter: ["text-summary", "html"],
      reportsDirectory: "test/.coverage",
      // The floor the tests must keep; a pull request that lowers coverage below it fails CI.
      thresholds: {
        statements: 90,
        lines: 90,
        functions: 90,
        branches: 85,
        // The schema builders on their own, so a well-covered UI kit can't hide a poorly tested DSL
        "schema-dsl/**": { statements: 90, lines: 90, functions: 90, branches: 85 },
      },
    },
  },
});
