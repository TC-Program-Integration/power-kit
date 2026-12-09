import fs from "node:fs";
import {
  choice,
  date,
  defineProject,
  defineSchema,
  existingTable,
  localChoice,
  lookup,
  memo,
  serialize,
  table,
  text,
  validate,
} from "@tc-program-integration/power-kit/schema-dsl";

const project = defineProject({
  key: "contoso",
  id: "3f9a2c1e-7b4d-4e8a-9c6f-2d1e0b5a8c74",
  publisherFrom: {
    uniqueName: "contoso_flows",
    publisher: "contosopublisher",
    prefix: "contoso",
    optionPrefix: 12345,
  },
  solution: {
    uniqueName: "contoso_schema",
    display: { en: "Contoso Callbacks Schema", fr: "Schéma des rappels Contoso" },
  },
});

const Priority = localChoice(
  project,
  {
    Low: [0, { en: "Low", fr: "Basse" }],
    Normal: [1, { en: "Normal", fr: "Normale" }],
    Urgent: [2, { en: "Urgent", fr: "Urgente" }],
  },
  { values: "raw" },
);

const contact = existingTable("contact");

const CallbackRequest = table("contoso_CallbackRequest", {
  display: { en: "Callback Request", fr: "Demande de rappel" },
  plural: { en: "Callback Requests", fr: "Demandes de rappel" },
  ownership: "user",
  primary: text("contoso_Topic", {
    display: { en: "Topic", fr: "Sujet" },
    description: { en: "What the callback is about", fr: "Objet du rappel" },
    maxLength: 200,
    required: "required",
  }),
  columns: {
    preferredDate: date("contoso_PreferredDate", {
      display: { en: "Preferred date", fr: "Date souhaitée" },
      description: { en: "When to call back", fr: "Quand rappeler" },
      format: "dateOnly",
    }),
    priority: choice("contoso_Priority", {
      display: { en: "Priority", fr: "Priorité" },
      description: { en: "How soon to call back", fr: "Priorité du rappel" },
      set: Priority,
      default: Priority.Normal.value,
    }),
    notes: memo("contoso_Notes", {
      display: { en: "Notes", fr: "Notes" },
      description: { en: "Additional details", fr: "Détails supplémentaires" },
      maxLength: 2000,
    }),
    contact: lookup("contoso_Contact", {
      display: { en: "Contact", fr: "Contact" },
      description: { en: "Who to call back", fr: "Personne à rappeler" },
      target: () => contact,
      cascade: "restrict",
    }),
  },
});

const schema = defineSchema(project, { tables: [CallbackRequest] });
const problems = validate(schema);
for (const p of problems) console.error(`${p.severity} ${p.path}: ${p.message}`);
if (problems.some((p) => p.severity === "error")) process.exit(1);

fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/schema.json", `${JSON.stringify(serialize(schema, "contoso-app 1.0.0"), null, 2)}\n`, "utf8");
console.log("Wrote dist/schema.json");
