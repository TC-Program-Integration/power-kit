import { describe, expect, it } from "vitest";
import {
  choice,
  date,
  defineSchema,
  diffSchemas,
  file,
  formatDiff,
  generateTypes,
  globalChoice,
  lookup,
  multiChoice,
  serialize,
  table,
  text,
  validate,
  view,
  wholeNumber,
  yesNo,
  type PayloadOf,
  type RecordOf,
} from "@schema-dsl";
import { L, named, testProject } from "./helpers";

const project = testProject();

const Priority = globalChoice(project, "tst_Priority", named("Priority"), {
  Low: [0, L("Low", "Faible")],
  High: [1, L("High", "Élevée")],
});

const Request = table("tst_Request", {
  ...named("Request"),
  plural: L("Requests", "Demandes"),
  ownership: "user",
  primary: text("tst_Title", { ...named("Title"), maxLength: 100 }),
  columns: {
    priority: choice("tst_Priority", { ...named("Priority"), set: Priority }),
    tags: multiChoice("tst_Tags", { ...named("Tags"), set: Priority }),
    count: wholeNumber("tst_Count", { ...named("Count"), isSecured: true }),
    active: yesNo("tst_Active", named("Active")),
    due: date("tst_Due", named("Due")),
    doc: file("tst_Doc", { ...named("Doc"), maxSizeKb: 1024 }),
  },
});

describe("schema-dsl codegen, column security, view filters, and diff", () => {
  it("generates TypeScript Record and Payload interfaces and infers RecordOf/PayloadOf", () => {
    const Target = table("tst_Target", {
      ...named("Target"),
      plural: L("Targets", "Cibles"),
      ownership: "organization",
      primary: text("tst_Name", { ...named("Name"), maxLength: 50 }),
      columns: {
        request: lookup("tst_RequestId", { ...named("Request"), target: () => Request }),
      },
    });
    const schema = defineSchema(project, { tables: [Request, Target] });
    const dts = generateTypes(schema);
    expect(dts).toContain("export type TstPriorityValue = 123450000 | 123450001;");
    expect(dts).toContain("export interface TstRequestRecord");
    expect(dts).toContain("readonly tst_count?: number | null;");
    expect(dts).toContain("export interface TstTargetPayload");
    expect(dts).toContain('"tst_RequestId@odata.bind"?: string | null;');
    expect(dts).not.toContain("\n  tst_doc?:");

    const rec: RecordOf<typeof Request> = { count: 3, active: true };
    const pay: PayloadOf<typeof Target> = { request: "/tst_requests(id-1)" };
    expect(rec.count).toBe(3);
    expect(pay.request).toContain("tst_requests");
  });

  it("serializes isSecured only when true and validates/serializes view queryType and filter", () => {
    const QuickFind = view("tst_RequestQuickFind", {
      table: Request,
      queryType: "quickFind",
      display: L("Quick Find", "Recherche rapide"),
      columns: ["primary", "count"],
      filter: [{ column: "active", operator: "eq", value: true }],
    });
    const BadFilter = view("tst_BadView", {
      table: Request,
      display: L("Bad", "Mauvais"),
      columns: ["primary"],
      filter: [{ column: "missing" as "primary", operator: "notNull" }],
    });
    const okSchema = defineSchema(project, { tables: [Request], views: [QuickFind] });
    expect(validate(okSchema)).toEqual([]);
    const json = serialize(okSchema, "test", { formsAndViews: true });
    const reqJson = (json.tables as Record<string, unknown>[])[0];
    const countCol = (reqJson.columns as Record<string, unknown>[]).find((c) => c.logicalName === "tst_count");
    const dueCol = (reqJson.columns as Record<string, unknown>[]).find((c) => c.logicalName === "tst_due");
    expect(countCol?.isSecured).toBe(true);
    expect(dueCol?.isSecured).toBeUndefined();
    const viewJson = (json.views as Record<string, unknown>[])[0];
    expect(viewJson.queryType).toBe("quickFind");
    expect(viewJson.filter).toEqual([{ column: "tst_active", operator: "eq", value: true }]);

    const badSchema = defineSchema(project, { tables: [Request], views: [BadFilter] });
    expect(validate(badSchema).some((p) => p.path.includes(".filter"))).toBe(true);
  });

  it("diffs two schemas into breaking and non-breaking changes and formats Markdown", () => {
    const PriorityV2 = globalChoice(project, "tst_Priority", named("Priority"), {
      Low: [0, L("Low", "Faible")],
      Urgent: [2, L("Urgent", "Urgente")],
    });
    const RequestV2 = table("tst_Request", {
      ...named("Request"),
      plural: L("Requests", "Demandes"),
      ownership: "organization",
      primary: text("tst_Title", { ...named("Title"), maxLength: 50 }),
      columns: {
        priority: choice("tst_Priority", { ...named("Priority"), set: PriorityV2 }),
        count: text("tst_Count", { ...named("Count"), maxLength: 20 }),
        notes: text("tst_Notes", { ...named("Notes"), maxLength: 200 }),
      },
    });
    const Extra = table("tst_Extra", {
      ...named("Extra"),
      plural: L("Extras", "Extras"),
      ownership: "user",
      primary: text("tst_Label", { ...named("Label"), maxLength: 50 }),
      columns: {},
    });

    const v1 = defineSchema(project, { tables: [Request] });
    const v2 = defineSchema(project, { tables: [RequestV2, Extra] });
    expect(formatDiff(diffSchemas(v1, v1))).toBe("No schema changes detected.");

    const diff = diffSchemas(v1, v2);
    expect(diff.breaking.length).toBeGreaterThanOrEqual(4);
    expect(diff.nonBreaking.length).toBeGreaterThanOrEqual(3);
    const md = formatDiff(diff);
    expect(md).toContain("### Breaking changes");
    expect(md).toContain("### Non-breaking changes");
  });
});
