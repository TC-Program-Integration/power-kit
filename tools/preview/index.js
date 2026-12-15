/**
 * @file index.js
 * @description Exposes file URLs for the local mock Dataverse preview scripts so standalone npm
 * consumers can mount a local preview or test harness without copying files from the starter repo.
 */

/** URLs to the bundled mock Dataverse browser scripts (load mockQuery before mockXrm). */
export const previewScripts = {
  mockQuery: new URL("./mock-query.js", import.meta.url),
  mockXrm: new URL("./mock-xrm.js", import.meta.url),
  mockPersist: new URL("./mock-persist.js", import.meta.url),
  mockMetadata: new URL("./mock-metadata.mjs", import.meta.url),
};
