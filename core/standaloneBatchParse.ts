/**
 * @file standaloneBatchParse.ts
 * @description Parses multipart/mixed $batch HTTP responses and extracts Dataverse error messages.
 */

/** One part of the Web API response, one HTTP response. */
export interface ResponsePart {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  contentId?: string;
  body: string;
}

/** Splits a $batch response into its HTTP responses, in order (change set parts included). */
export function parseBatchResponse(text: string): ResponsePart[] {
  const lines = text.split(/\r?\n/);
  const parts: ResponsePart[] = [];
  let contentId: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    const contentIdLine = /^Content-ID:\s*(\S+)/i.exec(lines[i]);
    if (contentIdLine) contentId = contentIdLine[1];
    const status = /^HTTP\/1\.1 (\d{3}) ?(.*)$/.exec(lines[i]);
    if (!status) continue;
    const headers: Record<string, string> = {};
    for (i++; i < lines.length && lines[i] !== ""; i++) {
      const colon = lines[i].indexOf(":");
      if (colon > 0) headers[lines[i].slice(0, colon).trim()] = lines[i].slice(colon + 1).trim();
    }
    const body: string[] = [];
    for (i++; i < lines.length && !lines[i].startsWith("--"); i++) body.push(lines[i]);
    parts.push({ status: Number(status[1]), statusText: status[2], headers, contentId, body: body.join("\n").trim() });
    contentId = undefined;
    i--;
  }
  return parts;
}

/** The Dataverse message in an error part. */
export function batchErrorMessage(part: ResponsePart): string {
  try {
    const parsed = JSON.parse(part.body) as { error?: { message?: string } };
    if (parsed.error?.message) return parsed.error.message;
  } catch {
    // Not JSON: fall back to the status
  }
  return `Dataverse request failed (${[part.status, part.statusText].filter(Boolean).join(" ")}).`;
}
