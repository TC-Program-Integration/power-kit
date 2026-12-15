/**
 * A fetch() stand-in that answers the Web API requests the standalone client makes (core/standaloneClient.ts) from
 * the same fixture data the native Xrm mock uses, and records writes in the mock's own shape. Used by the parity
 * tests (test/unit/core/parity-*.test.ts).
 *
 * It reuses the mock's row filtering (tools/preview/mock-query.js), so the parity tests prove that both clients
 * send and read the same requests and results, not that Dataverse evaluates every OData query the same way.
 */
import type { MockData, MockWrite } from "./mockDataverse";

export const ORIGIN = "https://example.crm.dynamics.com";
export const BASE = `${ORIGIN}/api/data/v9.2/`;

/** The pure helpers of tools/preview/mock-query.js. */
interface MockQuery {
  clean: (id: unknown) => string;
  toResponse: (row: Record<string, unknown>, select?: string[]) => Record<string, unknown>;
  parseOptions: (options: string) => {
    select?: string[];
    filter: string | null;
    top?: number;
    orderby?: string;
    descending: boolean;
  };
  matches: (row: Record<string, unknown>, filter: string | null) => boolean;
  rawValue: (field: unknown) => unknown;
}
const query = () => (window as unknown as { mockQuery: MockQuery }).mockQuery;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const noContent = () => new Response(null, { status: 204 });

/** A Dataverse stand-in over `data`: its `fetch` and the writes it received. */
export function fakeDataverse(data: MockData) {
  const writes: MockWrite[] = [];
  const names = Object.keys(data.tables);
  const setOf = (name: string) => data.tables[name].entitySet ?? `${name}s`;
  const idOf = (name: string) => data.tables[name].idField ?? `${name}id`;
  const tableOfSet = (set: string) => names.find((name) => setOf(name) === set)!;
  const { clean, toResponse, parseOptions, matches, rawValue } = query();

  /** A change set operation of a $batch body, recorded and answered like a Dataverse part. */
  function batchPart(method: string, path: string, payload: Record<string, unknown> | undefined, id: number) {
    const match = /^([^(]+)(?:\(([^)]+)\))?$/.exec(path)!;
    const set = match[1];
    const rowId = match[2] as string | undefined;
    const table = tableOfSet(set);
    const type = { POST: "createRecord", PATCH: "updateRecord", DELETE: "deleteRecord" }[method]!;
    const newId = crypto.randomUUID();
    writes.push({ type, table, id: rowId ?? newId, payload });
    const location = rowId ? "" : `Location: ${BASE}${set}(${newId})\n`;
    return `--changesetresponse_x\nContent-Type: application/http\nContent-ID: ${id}\n\nHTTP/1.1 204 No Content\n${location}\n`;
  }

  async function handle(url: string, init: RequestInit = {}): Promise<Response> {
    if (!url.startsWith(BASE)) return noContent(); // the mock's /__log call
    const path = decodeURIComponent(url.slice(BASE.length));
    const method = init.method ?? "GET";
    const body = typeof init.body === "string" && !path.startsWith("$batch") ? JSON.parse(init.body) : undefined;
    const entity = /^EntityDefinitions\(LogicalName='([^']+)'\)/.exec(path);
    if (entity) {
      const name = entity[1];
      return json({
        EntitySetName: setOf(name),
        PrimaryIdAttribute: idOf(name),
        PrimaryNameAttribute: data.tables[name].nameField,
      });
    }
    const relationship = /^RelationshipDefinitions\(SchemaName='([^']+)'\)/.exec(path);
    if (relationship)
      return json(data.relationships?.[relationship[1]] ?? {}, data.relationships?.[relationship[1]] ? 200 : 404);
    if (path.startsWith("$batch")) {
      const text = String(init.body).replaceAll("\r\n", "\n");
      const parts = [
        ...text.matchAll(/Content-ID: (\d+)\n\n(POST|PATCH|DELETE) ([^ ]+) HTTP\/1\.1\n[\s\S]*?\n\n(\{.*)?/g),
      ];
      const answers = parts.map(([, id, verb, target, payload]) =>
        batchPart(
          verb,
          target.slice(BASE.length),
          payload ? (JSON.parse(payload) as Record<string, unknown>) : undefined,
          Number(id),
        ),
      );
      return new Response(`--batchresponse_x\n${answers.join("")}--changesetresponse_x--\n--batchresponse_x--`, {
        status: 200,
      });
    }
    const ref = /^([^(/?]+)\(([^)]+)\)\/[^/]+\/\$ref$/.exec(path);
    if (ref) {
      const related = String(body["@odata.id"]).slice(BASE.length).split("(");
      const relatedEntities = [{ entityType: tableOfSet(related[0]), id: related[1].replace(")", "") }];
      writes.push({ type: "Associate", table: tableOfSet(ref[1]), id: ref[2], payload: { relatedEntities } });
      return noContent();
    }
    const [, set, id, rest = ""] = /^([^(?]+)(?:\(([^)]+)\))?(\?.*)?$/.exec(path)!;
    const table = tableOfSet(set);
    const rows = data.tables[table].records;
    if (method === "POST") {
      const newId = crypto.randomUUID();
      writes.push({ type: "createRecord", table, id: newId, payload: body });
      return json({ [idOf(table)]: newId }, 201);
    }
    if (method === "PATCH" || method === "DELETE") {
      writes.push({ type: method === "PATCH" ? "updateRecord" : "deleteRecord", table, id, payload: body });
      return noContent();
    }
    if (id) {
      const row = rows.find((r) => clean(r[idOf(table)]) === clean(id));
      return row
        ? json(toResponse(row, parseOptions(rest).select))
        : json({ error: { message: `No ${table} ${id}.` } }, 404);
    }
    const { select, filter, top, orderby, descending } = parseOptions(rest);
    let found = rows.filter((row) => matches(row, filter));
    if (orderby)
      found = [...found].sort((a, b) =>
        String(rawValue(a[orderby]) ?? "").localeCompare(String(rawValue(b[orderby]) ?? "")),
      );
    if (descending) found.reverse();
    return json({ value: found.slice(0, top).map((row) => toResponse(row, select)) });
  }

  return { fetch: (url: RequestInfo | URL, init?: RequestInit) => handle(String(url), init), writes: () => writes };
}
