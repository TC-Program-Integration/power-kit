import { describe, expect, it } from "vitest";
import {
  checkRequired,
  checkboxes,
  date,
  emptyValue,
  isEmpty,
  number,
  parseChoice,
  parseDate,
  parseId,
  parseNumber,
  parseYesNo,
  requiredMessage,
  text,
  choice,
} from "@ui";

describe("parse", () => {
  it("reads numbers, and null for empty or not a number", () => {
    expect(parseNumber("12.5")).toBe(12.5);
    expect(parseNumber("0")).toBe(0);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("  ")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
  });

  it("reads choices, Yes/No, ids and dates", () => {
    expect(parseChoice("897630000")).toBe(897630000);
    expect(parseChoice("")).toBeNull();
    expect(parseYesNo("true")).toBe(true);
    expect(parseYesNo("false")).toBe(false);
    expect(parseYesNo("na")).toBeNull();
    expect(parseYesNo("")).toBeNull();
    expect(parseId("abc")).toBe("abc");
    expect(parseId("")).toBeNull();
    expect(parseDate("2026-11-02")).toBe("2026-11-02");
    expect(parseDate("")).toBeNull();
  });
});

describe("required fields", () => {
  const specs = {
    subject: text({ id: "subject", label: "Subject", required: true }),
    due: date({ id: "due", label: "Due date", required: true }),
    hours: number({ id: "hours", label: "TAN hours", required: true }),
    kind: choice({ id: "kind", label: "Kind", table: "t", column: "c", required: true }),
    custom: choice({
      id: "custom",
      label: "Custom",
      table: "t",
      column: "c",
      required: true,
      requiredMessage: "Pick it.",
    }),
    modes: checkboxes({ id: "modes", label: "Transportation mode", table: "t", required: true }),
    optional: text({ id: "optional", label: "Optional" }),
    hidden: text({ id: "hidden", label: "Hidden", required: true }),
  };
  const empty = {
    subject: "  ",
    due: "",
    hours: "x",
    kind: "",
    custom: "",
    modes: [] as string[],
    optional: "",
    hidden: "",
  };

  it("asks with 'Enter' for typed fields and 'Select' for lists", () => {
    const { errors, first } = checkRequired(specs, empty, (name) => name !== "hidden");
    expect(errors).toEqual({
      subject: "Enter subject.",
      due: "Enter due date.",
      hours: "Enter TAN hours.",
      kind: "Select kind.",
      custom: "Pick it.",
      modes: "Select at least one transportation mode.",
    });
    expect(first).toBe("subject");
  });

  it("is satisfied by answers, and skips hidden fields", () => {
    const answered = { ...empty, subject: "x", due: "2026-01-01", hours: "3", kind: "1", custom: "2", modes: ["a"] };
    expect(checkRequired(specs, answered, (name) => name !== "hidden")).toEqual({ errors: {}, first: undefined });
  });

  it("knows what empty is", () => {
    expect(isEmpty(specs.subject, " ")).toBe(true);
    expect(isEmpty(specs.hours, "0")).toBe(false);
    expect(isEmpty(specs.modes, [])).toBe(true);
    expect(emptyValue(specs.modes)).toEqual([]);
    expect(emptyValue(specs.subject)).toBe("");
    expect(requiredMessage(specs.kind)).toBe("Select kind.");
  });
});
