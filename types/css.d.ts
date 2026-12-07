/**
 * A component's .css file, imported for its effect. A project's bundler puts it into the page's CSS; the project
 * declares the same in its src/global.d.ts. This one is for type-checking the package in this repository only.
 */
declare module "*.css";
