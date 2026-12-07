import { beforeEach, describe, expect, it, vi } from "vitest";
import { Metadata } from "@core";
import { Ids, installMockDataverse } from "../../helpers/mockDataverse";

describe("Metadata", () => {
  beforeEach(() => installMockDataverse());

  it("uses the table's entity set name in bind paths", async () => {
    await expect(Metadata.recordPath("task", "{ABC}")).resolves.toBe("/tasks(ABC)");
    await expect(Metadata.recordPath("account", Ids.account)).resolves.toBe(`/accounts(${Ids.account})`);
  });

  it("reads choice options in the column's order", async () => {
    await expect(Metadata.columnOptions("task", "prioritycode")).resolves.toEqual([
      { value: "0", label: "Low" },
      { value: "1", label: "Normal" },
      { value: "2", label: "High" },
    ]);
  });

  it("fails clearly for a column without options", async () => {
    await expect(Metadata.columnOptions("task", "subject")).rejects.toThrow(/task.subject/);
  });

  it("lists active records sorted by name", async () => {
    const options = await Metadata.recordOptions("account");
    expect(options.map((o) => o.label)).toEqual(["Air Test Ltd.", "Coastal Ferries Inc."]);
  });

  it("returns both navigation property names of an N:N relationship for $expand", async () => {
    installMockDataverse((data) => {
      data.relationships = {
        pidev_sitevisit_inspector: {
          Entity1LogicalName: "pidev_request",
          Entity2LogicalName: "pidev_mode",
          Entity1NavigationPropertyName: "pidev_request_modes",
          Entity2NavigationPropertyName: "pidev_mode_requests",
        },
      };
    });
    await expect(Metadata.manyToMany("pidev_sitevisit_inspector")).resolves.toEqual({
      SchemaName: "pidev_sitevisit_inspector",
      Entity1LogicalName: "pidev_request",
      Entity2LogicalName: "pidev_mode",
      Entity1NavigationPropertyName: "pidev_request_modes",
      Entity2NavigationPropertyName: "pidev_mode_requests",
    });
  });

  it("reads French choice and boolean labels, caches across switches, and localizes unnamed records", async () => {
    installMockDataverse((data) => {
      data.user.languageId = 1036;
      data.choices = {
        "task.prioritycode": [
          [0, "Low", "Basse"],
          [1, "Normal", "Normale"],
          [2, "High", "Haute"],
        ],
        "task.isactive": "boolean",
      };
      data.tables.account.records = [{ accountid: Ids.account, name: "", statecode: 0 }];
    });
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(Metadata.columnOptions("task", "prioritycode")).resolves.toEqual([
      { value: "0", label: "Basse" },
      { value: "1", label: "Normale" },
      { value: "2", label: "Haute" },
    ]);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    await expect(Metadata.columnOptions("task", "prioritycode", "en")).resolves.toEqual([
      { value: "0", label: "Low" },
      { value: "1", label: "Normal" },
      { value: "2", label: "High" },
    ]);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    await expect(Metadata.columnOptions("task", "isactive", "en")).resolves.toEqual([
      { value: "false", label: "No" },
      { value: "true", label: "Yes" },
    ]);
    await expect(Metadata.columnOptions("task", "isactive", "fr")).resolves.toEqual([
      { value: "false", label: "Non" },
      { value: "true", label: "Oui" },
    ]);
    await expect(Metadata.recordOptions("account", undefined, "fr")).resolves.toEqual([
      { value: Ids.account, label: "(sans nom)" },
    ]);
  });

  it("returns null for an unknown N:N relationship", async () => {
    await expect(Metadata.manyToMany("nothing_here")).resolves.toBeNull();
  });
});
