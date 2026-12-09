/**
 * @file index.ts
 * @description The shared core: everything here is free of project table names and safe to
 * use from any feature. Import from "@tc-program-integration/power-kit/core" (or "@core").
 */

export * from "./batch";
export * from "./environment";
export * from "./errors";
export * from "./metadata";
export * from "./navigation";
export * from "./records";
export * from "./user";
export * from "./webApi";
export * from "./xrm";
export * from "./standaloneLookup";
export * from "./xml";
export type { FeatureSchema } from "./schema";
