import { afterEach, describe, expect, it, vi } from "vitest";
import { executeAction, executeFunction } from "@core/actions";
import { executeBatch } from "@core/batch";
import { deleteFileColumn, downloadFileColumn, MAX_SINGLE_FILE_BYTES, uploadFileColumn } from "@core/files";
import { Metadata } from "@core/metadata";
import { deleteRecord, disassociate } from "@core/records";
import { buildBatchBody } from "@core/standaloneBatch";
import { standaloneClient } from "@core/standaloneClient";
import { installMockDataverse } from "../../helpers/mockDataverse";

const ID_A = "11111111-1111-1111-1111-111111111111";
const ID_B = "22222222-2222-2222-2222-222222222222";

afterEach(() => {
  Metadata.clearCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("file column helpers", () => {
  it("uploads, downloads, and deletes a file column and rejects files over 128 MB", async () => {
    installMockDataverse();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response("hello", { status: 200, headers: { "Content-Disposition": 'attachment; filename="note.txt"' } }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: { message: "Denied" } }), { status: 403 }));
    vi.stubGlobal("fetch", fetchMock);

    await uploadFileColumn("account", ID_A, "new_doc", "note.txt", new Uint8Array([1, 2, 3]), { retry: false });
    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
    expect(fetchMock.mock.calls[0][1].headers["x-ms-file-name"]).toBe("note.txt");

    const downloaded = await downloadFileColumn("account", ID_A, "new_doc", { retry: false });
    expect(downloaded.fileName).toBe("note.txt");
    expect(await downloaded.blob.text()).toBe("hello");

    await deleteFileColumn("account", ID_A, "new_doc", { retry: false });
    expect(fetchMock.mock.calls[2][1].method).toBe("DELETE");

    await expect(deleteFileColumn("account", ID_A, "new_doc", { retry: false })).rejects.toThrow("Denied");

    const oversized = { size: MAX_SINGLE_FILE_BYTES + 1 } as Blob;
    Object.setPrototypeOf(oversized, Blob.prototype);
    await expect(uploadFileColumn("account", ID_A, "new_doc", "huge.bin", oversized)).rejects.toThrow(/128 MB/);
  });
});

describe("actions, functions, disassociate, deleteRecord, and batch N:N", () => {
  it("executes unbound and bound actions/functions through standaloneClient", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ Result: "ok" }), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ EntitySetName: "accounts", PrimaryIdAttribute: "accountid", PrimaryNameAttribute: "name" }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ Total: 42 }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const client = standaloneClient({ getClientUrl: () => "https://example.crm.dynamics.com" } as Xrm.GlobalContext);
    vi.stubGlobal("Xrm", client);

    const act = await executeAction<{ Result: string }>({
      name: "new_DoWork",
      parameters: { Text: "hi", Count: 2, Flag: true },
    });
    expect(act.Result).toBe("ok");

    const fn = await executeFunction<{ Total: number }>({
      name: "new_Calc",
      entity: { table: "account", id: ID_A },
      parameters: { Rate: 1.5, Code: "A'B" },
    });
    expect(fn.Total).toBe(42);
    expect(String(fetchMock.mock.calls[2][0])).toContain("Microsoft.Dynamics.CRM.new_Calc(Rate=1.5,Code='A''B')");
  });

  it("disassociates, deletes, and builds batch Associate/Disassociate parts", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            Entity1LogicalName: "account",
            Entity2LogicalName: "contact",
            Entity1NavigationPropertyName: "account_contacts",
            Entity2NavigationPropertyName: "contact_accounts",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ EntitySetName: "accounts", PrimaryIdAttribute: "accountid", PrimaryNameAttribute: "name" }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const client = standaloneClient({ getClientUrl: () => "https://example.crm.dynamics.com" } as Xrm.GlobalContext);
    vi.stubGlobal("Xrm", client);

    await disassociate({ table: "account", id: ID_A }, "account_contact", { ids: [ID_B] });
    expect(String(fetchMock.mock.calls[2][0])).toContain(`accounts(${ID_A})/account_contacts(${ID_B})/$ref`);
    expect(fetchMock.mock.calls[2][1].method).toBe("DELETE");

    await deleteRecord("account", ID_A);
    expect(fetchMock.mock.calls[3][1].method).toBe("DELETE");

    const body = await buildBatchBody(
      {
        base: "https://example.crm.dynamics.com/api/data/v9.2/",
        entitySet: async (t) => `${t}s`,
        recordPath: async (t, id) => `${t}s(${id})`,
        manyToManyNav: async () => "account_contacts",
      },
      [
        {
          target: { entityType: "account", id: ID_A },
          relatedEntities: [{ entityType: "contact", id: ID_B }],
          relationship: "account_contact",
          getMetadata: () => ({ operationName: "Associate" }),
        },
        {
          target: { entityType: "account", id: ID_A },
          relatedEntityId: ID_B,
          relationship: "account_contact",
          getMetadata: () => ({ operationName: "Disassociate" }),
        },
      ],
      { batch: "b", changeSet: "c" },
    );
    expect(body).toContain(
      `POST https://example.crm.dynamics.com/api/data/v9.2/accounts(${ID_A})/account_contacts/$ref`,
    );
    expect(body).toContain(
      `DELETE https://example.crm.dynamics.com/api/data/v9.2/accounts(${ID_A})/account_contacts(${ID_B})/$ref`,
    );

    installMockDataverse();
    const xrm = (window as unknown as { Xrm: typeof Xrm }).Xrm;
    vi.spyOn(xrm.WebApi.online, "executeMultiple").mockResolvedValueOnce([{ ok: true }, { ok: true }] as never);
    await expect(
      executeBatch([
        {
          kind: "associate",
          target: { table: "account", id: ID_A },
          relationship: "account_contact",
          related: { table: "contact", id: ID_B },
        },
        {
          kind: "disassociate",
          target: { table: "account", id: ID_A },
          relationship: "account_contact",
          relatedId: ID_B,
        },
      ]),
    ).resolves.toEqual([]);
  });
});
