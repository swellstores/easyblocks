import { createIndexedDBBackend } from "./IndexedDBBackend";

describe("IndexedDBBackend (in-memory fallback)", () => {
  test("creates, retrieves, updates with monotonic version, lists, and deletes documents", async () => {
    const backend = createIndexedDBBackend({ dbName: "test_db" });

    const created = await backend.documents.create({
      entry: { _id: "root-1", _component: "Page", body: [] },
    });

    expect(created.id).toMatch(/^doc_/);
    expect(created.version).toBe(1);

    const fetched = await backend.documents.get({ id: created.id });
    expect(fetched).toEqual(created);

    const updated = await backend.documents.update({
      id: created.id,
      version: 1,
      entry: {
        _id: "root-1",
        _component: "Page",
        body: [{ _id: "s1", _component: "Section" }],
      },
    });

    expect(updated.version).toBe(2);
    expect(updated.entry.body).toHaveLength(1);

    const listed = await backend.documents.list();
    expect(listed).toHaveLength(1);

    await backend.documents.delete({ id: created.id });
    await expect(backend.documents.get({ id: created.id })).rejects.toThrow(
      /not found/
    );
  });

  test("creates, retrieves, updates, and deletes templates", async () => {
    const backend = createIndexedDBBackend();

    const tpl = await backend.templates.create({
      label: "Hero Section",
      entry: { _id: "hero-1", _component: "Hero" },
      width: 1200,
      widthAuto: false,
    });

    expect(tpl.id).toMatch(/^tpl_/);
    expect(tpl.isUserDefined).toBe(true);

    const all = await backend.templates.getAll();
    expect(all).toHaveLength(1);

    const updated = await backend.templates.update({
      id: tpl.id,
      label: "Updated Hero",
    });
    expect(updated.label).toBe("Updated Hero");

    const fetched = await backend.templates.get({ id: tpl.id });
    expect(fetched.label).toBe("Updated Hero");

    await backend.templates.delete({ id: tpl.id });
    expect(await backend.templates.getAll()).toHaveLength(0);
  });
});
