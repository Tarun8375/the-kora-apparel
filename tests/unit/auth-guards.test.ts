import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ getServerSession: vi.fn(), grant: vi.fn() }));
vi.mock("next-auth", () => ({ getServerSession: mocks.getServerSession }));
vi.mock("@/auth", () => ({ authOptions: {} }));
vi.mock("@/lib/prisma", () => ({ prisma: { adminMfaGrant: { findFirst: mocks.grant } } }));
vi.mock("@/server/auth/mfa", () => ({ sessionHash: (value: string) => `hash-${value}` }));
import { requireAdmin, requireUser } from "@/server/auth/guards";

describe("authorization guards", () => {
  beforeEach(() => { mocks.getServerSession.mockReset(); mocks.grant.mockReset(); });
  it("rejects anonymous users", async () => {
    mocks.getServerSession.mockResolvedValue(null);
    await expect(requireUser()).rejects.toThrow("Unauthorized");
  });
  it("rejects customers from admin", async () => {
    mocks.getServerSession.mockResolvedValue({ user: { id: "customer", role: "USER" } });
    await expect(requireAdmin()).rejects.toThrow("Administrator access required");
  });
  it("fails closed for admins without a verified MFA session", async () => {
    mocks.getServerSession.mockResolvedValue({ user: { id: "owner", role: "ADMIN" } });
    await expect(requireAdmin()).rejects.toThrow("MFA verification is required");
  });
  it("rejects a session without a valid grant", async () => {
    mocks.getServerSession.mockResolvedValue({ user: { id: "owner", role: "ADMIN", mfaSessionId: "session-a" } });
    mocks.grant.mockResolvedValue(null);
    await expect(requireAdmin()).rejects.toThrow("MFA verification is required");
    expect(mocks.grant).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ sessionHash: "hash-session-a", mfa: expect.objectContaining({ userId: "owner" }) }) }));
  });
  it("accepts an admin only with a matching valid grant", async () => {
    mocks.getServerSession.mockResolvedValue({ user: { id: "owner", role: "ADMIN", mfaSessionId: "session-b" } });
    mocks.grant.mockResolvedValue({ id: "grant" });
    await expect(requireAdmin()).resolves.toMatchObject({ id: "owner" });
  });
});
