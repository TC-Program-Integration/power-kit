/**
 * @file errors.ts
 * @description Turning anything that was thrown into text a person can read.
 */

/**
 * The message of anything that was thrown: the `message` of an error, a string as it is,
 * anything else as text. Use it in `catch (error)` blocks, where `error` is `unknown`.
 * It reads `message` instead of testing `instanceof Error`, because an error thrown by the
 * Xrm of the parent frame belongs to another window and fails that test.
 */
export function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (typeof error === "object" && error !== null) {
    const { message, name } = error as { message?: unknown; name?: unknown };
    if (typeof message === "string" && message !== "") return message;
    if (typeof name === "string" && name !== "") return name;
  }
  const json = JSON.stringify(error) as string | undefined;
  return json ?? String(error);
}
