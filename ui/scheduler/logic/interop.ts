/**
 * @file interop.ts
 * @description Reads the default export of a CommonJS package the same way in the browser bundle
 * (esbuild treats the project as an ES module package, so a CommonJS default import is the whole
 * `module.exports` object) and in the tests. No React here.
 */

/**
 * The value a default import of a CommonJS module means: `module.default` when the import is the
 * whole `module.exports` object, the import itself when it already is the exported function.
 */
export function unwrapDefault<T>(imported: T): T {
  if (typeof imported === "function") return imported;
  const inner: unknown =
    typeof imported === "object" && imported !== null ? Reflect.get(imported, "default") : undefined;
  return (inner ?? imported) as T;
}
