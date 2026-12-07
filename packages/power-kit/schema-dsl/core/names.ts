/**
 * @file Name helpers shared by the builders, the checks and the serializer.
 * @description A schema name is written once (contoso_DueDate); the logical name is its lower case,
 * as Dataverse does it.
 */

/** The logical name of a schema name: its lower case. */
export function logicalName(schemaName: string): string {
  return schemaName.toLowerCase();
}

/** The part of a name after the publisher prefix ("contoso_request" → "request"); the name itself when it has none. */
export function withoutPrefix(name: string): string {
  const at = name.indexOf("_");
  return at < 0 ? name : name.slice(at + 1);
}

/** The prefix of a name ("contoso_Request" → "contoso"), or "" when it has none. */
export function prefixOf(name: string): string {
  const at = name.indexOf("_");
  return at < 0 ? "" : name.slice(0, at);
}

/**
 * The English plural Dataverse gives an entity set name: "y" after a consonant → "ies",
 * "s", "x", "z", "ch", "sh" → "es", otherwise "s".
 */
export function pluralSetName(logical: string): string {
  if (/[^aeiou]y$/.test(logical)) return `${logical.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/.test(logical)) return `${logical}es`;
  return `${logical}s`;
}
