import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ findMany: vi.fn(), count: vi.fn(), findFirst: vi.fn(), transaction: vi.fn(), mediaFindMany: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { product: { findMany: mock.findMany, count: mock.count, findFirst: mock.findFirst }, media: { findMany: mock.mediaFindMany }, $transaction: mock.transaction } }));
import { getPublishedProduct, listPublishedProducts } from "@/server/catalog/public-products";

describe("public product queries", () => {
  beforeEach(() => { vi.clearAllMocks(); mock.transaction.mockResolvedValue([[], 0]); mock.findMany.mockResolvedValue([]); mock.mediaFindMany.mockResolvedValue([]); });
  it("restricts listings to already published products", async () => {
    await listPublishedProducts("shirt", 1);
    expect(mock.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ status: "PUBLISHED", publishedAt: expect.objectContaining({ not: null, lte: expect.any(Date) }) }) }));
  });
  it("does not query invalid slugs and restricts product detail", async () => {
    expect(await getPublishedProduct("../draft")).toBeNull();
    expect(mock.findFirst).not.toHaveBeenCalled();
    await getPublishedProduct("sample");
    expect(mock.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ slug: "sample", status: "PUBLISHED", publishedAt: expect.objectContaining({ not: null, lte: expect.any(Date) }) }) }));
  });
  it("requires colour and size on the same eligible variant and respects availability and price", async () => {
    const product = (id: string, variants: unknown[]) => ({ id, slug: id, title: id, description: null, regularPricePaise: 20000, salePricePaise: null, fabric: null, gsm: null, fit: null, care: null, publishedAt: new Date(), media: [], categories: [], collections: [], attributes: [], colors: [], variants });
    mock.findMany.mockResolvedValue([
      product("split-variants", [{ id: "a", sku: "a", pricePaise: 15000, inventory: { onHand: 4, reserved: 0 }, globalSize: { label: "S" }, productColor: { color: { name: "Black", hex: "#000000" } } }, { id: "b", sku: "b", pricePaise: 15000, inventory: { onHand: 4, reserved: 0 }, globalSize: { label: "M" }, productColor: { color: { name: "White", hex: "#ffffff" } } }]),
      product("eligible", [{ id: "c", sku: "c", pricePaise: 16000, inventory: { onHand: 3, reserved: 1 }, globalSize: { label: "M" }, productColor: { color: { name: "Black", hex: "#000000" } } }]),
      product("out-of-stock", [{ id: "d", sku: "d", pricePaise: 16000, inventory: { onHand: 1, reserved: 1 }, globalSize: { label: "M" }, productColor: { color: { name: "Black", hex: "#000000" } } }]),
    ]);
    const result = await listPublishedProducts("", 1, { colors: ["Black"], sizes: ["M"], minPricePaise: 15500, maxPricePaise: 16500, inStock: true });
    expect(result.items.map(item => item.slug)).toEqual(["eligible"]);
  });
});
