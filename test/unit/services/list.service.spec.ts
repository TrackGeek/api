import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListService } from "@/modules/list/service/list.service";

describe("ListService item order", () => {
  const db = {
    list: { findUnique: vi.fn(), findFirst: vi.fn() },
    listItem: { findMany: vi.fn(), update: vi.fn((args) => args) },
    offsetPagination: vi.fn(),
    $transaction: vi.fn(),
  };
  const service = new ListService(db as any, {} as any);

  beforeEach(() => {
    vi.resetAllMocks();
    db.list.findUnique.mockResolvedValue({ id: "list" });
    db.offsetPagination.mockResolvedValue({ items: [], pages: 0 });
  });

  it("paginates by imported position with stable tie-breaking and unpositioned items last", async () => {
    await service.getItemsByListId({ listId: "list", page: 2, itemsPerPage: 18 });
    expect(db.offsetPagination).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { listId: "list" },
        page: 2,
        itemsPerPage: 18,
        orderBy: [{ position: { sort: "asc", nulls: "last" } }, { id: "asc" }],
      }),
    );
  });

  it("does not paginate a list that no longer exists", async () => {
    db.list.findUnique.mockResolvedValueOnce(null);
    await expect(service.getItemsByListId({ listId: "missing" })).rejects.toThrow();
    expect(db.offsetPagination).not.toHaveBeenCalled();
  });

  describe("reorderListItems", () => {
    const ids = ["a", "b", "c", "d"];

    beforeEach(() => {
      db.list.findFirst.mockResolvedValue({ id: "list" });
      db.listItem.findMany.mockResolvedValue(ids.map((id) => ({ id })));
      db.listItem.update.mockImplementation((args) => args);
    });

    it("rewrites all positions, keeping unlisted items after the requested ones", async () => {
      await service.reorderListItems({ listId: "list", userId: "u", listItemIds: ["c", "a"] });
      const updates = db.$transaction.mock.calls[0][0];
      expect(updates.map((u: any) => [u.where.id, u.data.position])).toEqual([
        ["c", 0],
        ["a", 1],
        ["b", 2],
        ["d", 3],
      ]);
    });

    it("rejects non-owner", async () => {
      db.list.findFirst.mockResolvedValueOnce(null);
      await expect(service.reorderListItems({ listId: "list", userId: "x", listItemIds: ["a"] })).rejects.toThrow();
      expect(db.$transaction).not.toHaveBeenCalled();
    });

    it("rejects foreign item ids", async () => {
      await expect(service.reorderListItems({ listId: "list", userId: "u", listItemIds: ["zzz"] })).rejects.toThrow();
      expect(db.$transaction).not.toHaveBeenCalled();
    });
  });
});
