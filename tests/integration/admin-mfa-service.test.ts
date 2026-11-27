import { beforeEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { createTotp } from "../../src/server/auth/mfa-crypto";

type MfaRecord = { id: string; userId: string; secretCiphertext: string; enrollmentSessionHash: string | null; enabledAt: Date | null; lastUsedStep: bigint | null };
type Recovery = { id: string; mfaId: string; codeHash: string; usedAt: Date | null };
const store = vi.hoisted(() => ({ mfa: null as MfaRecord | null, codes: [] as Recovery[], grants: new Map<string, { mfaId: string; expiresAt: Date }>(), attempts: 0 }));
const mockDb = vi.hoisted(() => {
  const tx = {
    $queryRaw: vi.fn(async () => []),
    adminMfa: {
      findUnique: vi.fn(async () => store.mfa ? { ...store.mfa, recoveryCodes: store.codes.filter(code => !code.usedAt) } : null),
      update: vi.fn(async ({ data }: { data: Partial<MfaRecord> }) => { Object.assign(store.mfa!, data); return store.mfa; }),
    },
    adminRecoveryCode: {
      createMany: vi.fn(async ({ data }: { data: { mfaId: string; codeHash: string }[] }) => { store.codes.push(...data.map((value, index) => ({ ...value, id: `code-${index}`, usedAt: null }))); }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: { usedAt: Date } }) => { Object.assign(store.codes.find(value => value.id === where.id)!, data); }),
    },
    adminMfaGrant: { upsert: vi.fn(async ({ create }: { create: { sessionHash: string; mfaId: string; expiresAt: Date } }) => { store.grants.set(create.sessionHash, create); }) },
  };
  return { prisma: {
    $queryRaw: vi.fn(async () => [{ attempts: ++store.attempts }]),
    $transaction: vi.fn(async (callback: (value: typeof tx) => unknown) => callback(tx)),
    adminMfa: {
      findUnique: vi.fn(async () => store.mfa),
      create: vi.fn(async ({ data }: { data: { userId: string; secretCiphertext: string; enrollmentSessionHash: string } }) => { store.mfa = { ...data, id: "mfa", enabledAt: null, lastUsedStep: null }; return store.mfa; }),
    },
  } };
});
vi.mock("@/lib/prisma", () => mockDb);
vi.mock("@/lib/env", () => ({ env: { AUTH_SECRET: "test-auth-secret-that-is-at-least-32-characters", ADMIN_MFA_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64") } }));
import { beginEnrollment, sessionHash, verifyMfa } from "../../src/server/auth/mfa";

describe("MFA workflow with a mocked persistence layer", () => {
  beforeEach(() => { store.mfa = null; store.codes = []; store.grants.clear(); store.attempts = 0; });
  it("enrolls only the initiating session and rejects TOTP replay", async () => {
    const { secret } = await beginEnrollment("user", "session-a", "admin@example.test");
    expect(store.mfa?.secretCiphertext).not.toContain(secret);
    const code = createTotp("admin", secret).generate();
    expect(await verifyMfa("user", "session-b", code)).toBeNull();
    const result = await verifyMfa("user", "session-a", code);
    expect(result?.recoveryCodes).toHaveLength(10);
    expect(store.grants.has(sessionHash("session-a"))).toBe(true);
    expect(store.grants.has(sessionHash("session-b"))).toBe(false);
    expect(await verifyMfa("user", "session-a", code)).toBeNull();
  });
  it("consumes recovery codes once and binds a new grant to the verifying session", async () => {
    const { secret } = await beginEnrollment("user", "session-a", "admin@example.test");
    const result = await verifyMfa("user", "session-a", createTotp("admin", secret).generate());
    const code = result!.recoveryCodes![0];
    expect(await verifyMfa("user", "session-b", code)).not.toBeNull();
    expect(store.grants.has(sessionHash("session-b"))).toBe(true);
    expect(await verifyMfa("user", "session-c", code)).toBeNull();
    expect(store.grants.has(sessionHash("session-c"))).toBe(false);
  });
  it("enforces a durable counter's denial result", async () => {
    store.attempts = 8;
    await expect(beginEnrollment("user", randomBytes(16).toString("hex"), "admin@example.test")).rejects.toThrow("RATE_LIMITED");
  });
});
