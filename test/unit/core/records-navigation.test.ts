import { beforeEach, describe, expect, it } from "vitest";
import {
  associate,
  createThen,
  currentUser,
  currentUserHasRole,
  currentUserRecord,
  currentUserRoles,
  openDialog,
  openPage,
  openRecord,
  openRecordDialog,
  readSourceRecord,
} from "@core";
import { Ids, installMockDataverse, type MockDataverse, openWithRecord } from "../../helpers/mockDataverse";

let dv: MockDataverse;
beforeEach(() => {
  dv = installMockDataverse();
});

const formFor = (table: string, id: string | null) =>
  ({ data: { entity: { getId: () => id, getEntityName: () => table } } }) as unknown as Xrm.FormContext;

describe("createThen", () => {
  it("returns the new id when the follow-up succeeds", async () => {
    const id = await createThen("task", { subject: "A" }, async () => {});
    expect(dv.writes()).toEqual([expect.objectContaining({ type: "createRecord", id })]);
  });

  it("deletes the record again when the follow-up fails", async () => {
    await expect(
      createThen("task", { subject: "A" }, async () => {
        throw new Error("link failed");
      }),
    ).rejects.toThrow("Nothing was saved: link failed");
    expect(dv.writes().map((w) => w.type)).toEqual(["createRecord", "deleteRecord"]);
  });

  it("says so when the record could not be removed", async () => {
    dv.fail({ deleteRecord: "Access denied" });
    await expect(
      createThen("task", {}, async () => {
        throw new Error("link failed");
      }),
    ).rejects.toThrow(/was created but not completed/);
  });
});

describe("associate", () => {
  it("links in one request", async () => {
    await associate({ table: "account", id: Ids.account }, "account_contacts", {
      table: "contact",
      ids: [Ids.contact],
    });
    expect(dv.writes()).toEqual([expect.objectContaining({ type: "Associate", table: "account" })]);
  });

  it("does nothing without related ids", async () => {
    await associate({ table: "account", id: Ids.account }, "account_contacts", { table: "contact", ids: [] });
    expect(dv.writes()).toEqual([]);
  });
});

describe("dialogs", () => {
  it("passes the form's record to the page", async () => {
    await openRecordDialog(formFor("account", `{${Ids.account.toUpperCase()}}`), "x_/f/page.html", {
      title: "T",
      extra: { mode: "copy" },
    });
    expect(dv.writes()[0]).toMatchObject({
      type: "navigateTo",
      payload: { page: { data: `table=account&id=${Ids.account}&mode=copy` } },
    });
  });

  it("asks to save a new record first", async () => {
    await openRecordDialog(formFor("account", null), "x_/f/page.html", { title: "T" });
    expect(dv.alerts()).toEqual(["Save the record first."]);
    expect(dv.writes()).toEqual([]);
  });

  it("uses the feature's own message for an unsaved record", async () => {
    await openRecordDialog(formFor("account", null), "x_/f/page.html", {
      title: "T",
      unsavedMessage: "Save the plan first.",
    });
    expect(dv.alerts()).toEqual(["Save the plan first."]);
  });

  it("opens a dialog with no record and passes only the extra values", async () => {
    await openDialog("x_/f/page.html", { title: "T", width: 40, extra: { scope: "all" } });
    expect(dv.writes()[0]).toMatchObject({
      type: "navigateTo",
      payload: { page: { webresourceName: "x_/f/page.html", data: "scope=all" } },
    });
    expect(dv.alerts()).toEqual([]);
  });

  it("opens a dialog with no values at all", async () => {
    await openDialog("x_/f/page.html", { title: "T" });
    expect(dv.writes()[0]).toMatchObject({ payload: { page: { data: "" } } });
  });

  it("opens a full page, not a dialog, with the values it is given", async () => {
    await openPage("x_/f/page.html", { date: "2026-11-09" });
    const [write] = dv.writes();
    expect(write).toMatchObject({
      type: "navigateTo",
      payload: { page: { webresourceName: "x_/f/page.html", data: "date=2026-11-09" } },
    });
    expect(write.payload?.options).toEqual({ target: 1 });
  });

  it("opens a full page with no values at all", async () => {
    await openPage("x_/f/page.html");
    expect(dv.writes()[0]).toMatchObject({ payload: { page: { data: "" } } });
  });

  it("reads the source record back in the page", () => {
    openWithRecord("account", Ids.account);
    expect(readSourceRecord()).toEqual({ table: "account", id: Ids.account });
  });

  it("refuses a page opened without a record", () => {
    window.history.replaceState(null, "", "/");
    expect(() => readSourceRecord()).toThrow(/must be opened from a record/);
  });

  it("opens a record's form", async () => {
    await openRecord("task", "{ABC}");
    expect(dv.writes()).toEqual([expect.objectContaining({ type: "openForm", table: "task", id: "abc" })]);
  });
});

describe("current user", () => {
  it("reads the user from the context and their record", async () => {
    expect(currentUser()).toEqual({ id: Ids.user, name: "Preview User" });
    await expect(currentUserRecord(["title"])).resolves.toMatchObject({ title: "Analyst" });
  });

  it("reads the user's security roles from the context", () => {
    const roleId = "22222222-2222-4222-8222-222222222222";
    dv = installMockDataverse((data) => {
      data.user.roles = [{ id: roleId.toUpperCase(), name: "Project Lead" }];
    });
    expect(currentUserRoles()).toEqual([{ id: roleId, name: "Project Lead" }]);
    expect(currentUserHasRole("project integration", "project lead")).toBe(true);
    expect(currentUserHasRole("Project Integration")).toBe(false);
  });

  it("has no roles when the context lists none", () => {
    expect(currentUserRoles()).toEqual([]);
    expect(currentUserHasRole("Project Lead")).toBe(false);
  });
});
