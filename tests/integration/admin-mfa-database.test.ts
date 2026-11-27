import { describe, expect, it } from "vitest";
import { loadEnvConfig } from "@next/env";
import { randomUUID } from "node:crypto";

// This test uses a rollback-only transaction; it never commits a test record.
describe.skipIf(process.env.RUN_AUTH_DB_TESTS !== "1")("PostgreSQL MFA rate limit", () => {
  it("atomically blocks after eight attempts", async () => {
    loadEnvConfig(process.cwd(), true);
    const { PrismaClient } = await import("@prisma/client");
    const { consumeAttempt } = await import("../../src/server/auth/mfa");
    const client = new PrismaClient();
    const rollback = new Error("ROLLBACK_TEST");
    try {
      await expect(client.$transaction(async tx => {
        const id = `test-${randomUUID()}`;
        for (let attempt = 0; attempt < 8; attempt++) await consumeAttempt(id, tx);
        await expect(consumeAttempt(id, tx)).rejects.toThrow("RATE_LIMITED");
        throw rollback;
      }, { timeout: 20_000 })).rejects.toBe(rollback);
    } finally { await client.$disconnect(); }
  });
});
