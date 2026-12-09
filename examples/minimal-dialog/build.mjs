import esbuild from "esbuild";

await esbuild.build({
  entryPoints: ["src/page.tsx"],
  bundle: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  outfile: "dist/contoso_callback_page.js",
});
