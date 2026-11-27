import { describe, expect, it } from "vitest";
import { loadEnvConfig } from "@next/env";
import { randomUUID } from "node:crypto";
import { reorderMedia } from "../../src/server/media/order";

describe.skipIf(process.env.RUN_AUTH_DB_TESTS !== "1")("PostgreSQL media ordering", () => {
  it("persists relative ordering within a rollback-only transaction", async () => {
    loadEnvConfig(process.cwd(), true);
    const { PrismaClient } = await import("@prisma/client");
    const client = new PrismaClient();
    const rollback = new Error("ROLLBACK_TEST");
    try {
      await expect(client.$transaction(async tx => {
        const nonce = randomUUID();
        const first = await tx.media.create({ data: { publicId: `test/${nonce}/a`, provider: "test", url: "https://example.test/a", kind: "IMAGE" } });
        const second = await tx.media.create({ data: { publicId: `test/${nonce}/b`, provider: "test", url: "https://example.test/b", kind: "IMAGE" } });
        const before = await tx.media.findMany({ where: { id: { in: [first.id, second.id] } }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }], select: { id: true } });
        expect(await reorderMedia(tx, first.id, second.id)).toBe("ok");
        const ordered = await tx.media.findMany({ where: { id: { in: [first.id, second.id] } }, orderBy: { sortOrder: "asc" }, select: { id: true } });
        expect(ordered.map(value => value.id)).toEqual(before.map(value => value.id).reverse());
        throw rollback;
      }, { timeout: 30000 })).rejects.toBe(rollback);
    } finally { await client.$disconnect(); }
  });
});
