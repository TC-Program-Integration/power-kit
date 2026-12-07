import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentUserRecord, formattedValue, Metadata, openRecordDialog, textOf } from "@core";
import { Ids, installMockDataverse, openWithRecord } from "../../helpers/mockDataverse";

describe("record values", () => {
  it("reads text and formatted values, and falls back when they are missing", () => {
    const record = { name: "Air", count: 3, "count@OData.Community.Display.V1.FormattedValue": "3 items" };
    expect(textOf(record, "name")).toBe("Air");
    expect(textOf(record, "count")).toBe("");
    expect(formattedValue(record, "count")).toBe("3 items");
    expect(formattedValue(record, "name")).toBeUndefined();
  });
});

describe("current user record", () => {
  it("returns an empty record when the user's record cannot be read", async () => {
    installMockDataverse();
    window.Xrm.WebApi.retrieveRecord = (() =>
      Promise.reject(new Error("No access"))) as unknown as typeof window.Xrm.WebApi.retrieveRecord;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(currentUserRecord(["title"])).resolves.toEqual({});
  });
});

describe("Yes/No and status columns", () => {
  beforeEach(() => installMockDataverse());

  it("reads a Yes/No column as false then true", async () => {
    installMockDataverse((data) => {
      data.choices = { ...data.choices, "task.donotphone": "boolean" };
    });
    await expect(Metadata.columnOptions("task", "donotphone")).resolves.toEqual([
      { value: "false", label: "No" },
      { value: "true", label: "Yes" },
    ]);
  });
});

describe("openRecordDialog", () => {
  it("tells the user when the dialog cannot be opened", async () => {
    const dv = installMockDataverse();
    openWithRecord("account", Ids.account);
    dv.fail({ navigateTo: "Blocked" });
    const form = {
      data: { entity: { getEntityName: () => "account", getId: () => Ids.account } },
    } as unknown as Xrm.FormContext;
    await openRecordDialog(form, "pidev_/x/page.html", { title: "Thing" });
    expect(dv.alerts().join(" ")).toMatch(/Thing could not be opened/);
  });
});
