import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireUser: vi.fn(), begin: vi.fn(), verify: vi.fn(), find: vi.fn() }));
vi.mock("@/server/auth/guards", () => { class AuthorizationError extends Error {} return { AuthorizationError, requireUser: mocks.requireUser }; });
vi.mock("@/server/auth/mfa", () => ({ beginEnrollment: mocks.begin, verifyMfa: mocks.verify }));
vi.mock("@/lib/prisma", () => ({ prisma: { adminMfa: { findUnique: mocks.find } } }));
import { AuthorizationError } from "@/server/auth/guards";
import { GET, POST } from "@/app/api/admin/mfa/route";

function request(body: object, origin = "http://localhost:3000") {
  return new Request("http://localhost:3000/api/admin/mfa", { method: "POST", headers: { "Content-Type": "application/json", origin }, body: JSON.stringify(body) });
}
describe("admin MFA HTTP boundary", () => {
  beforeEach(() => { vi.clearAllMocks(); process.env.NEXTAUTH_URL = "http://localhost:3000"; });
  it("denies anonymous and customer access", async () => {
    mocks.requireUser.mockRejectedValueOnce(new AuthorizationError());
    expect((await GET()).status).toBe(403);
    mocks.requireUser.mockResolvedValueOnce({ id: "customer", role: "USER" });
    expect((await POST(request({ action: "enroll" }))).status).toBe(403);
    expect(mocks.begin).not.toHaveBeenCalled();
  });
  it("requires same origin for MFA operations", async () => {
    mocks.requireUser.mockResolvedValue({ id: "owner", role: "ADMIN", mfaSessionId: "session" });
    expect((await POST(request({ action: "verify", code: "123456" }, "https://other.example"))).status).toBe(403);
    expect(mocks.verify).not.toHaveBeenCalled();
  });
  it("returns an enrollment QR and manual key without caching", async () => {
    mocks.requireUser.mockResolvedValue({ id: "owner", role: "ADMIN", mfaSessionId: "session" });
    mocks.begin.mockResolvedValue({ secret: "JBSWY3DPEHPK3PXP", uri: "otpauth://totp/KORA%20APPAREL:admin?secret=JBSWY3DPEHPK3PXP&issuer=KORA%20APPAREL" });
    const response = await POST(request({ action: "enroll" }));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(body.secret).toBe("JBSWY3DPEHPK3PXP");
    expect(body.qr).toMatch(/^data:image\/png;base64,/);
  });
  it("returns failure, rate-limit and success states without exposing internals", async () => {
    mocks.requireUser.mockResolvedValue({ id: "owner", role: "ADMIN", mfaSessionId: "session" });
    mocks.verify.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("RATE_LIMITED")).mockResolvedValueOnce({ recoveryCodes: ["test-code"] });
    expect((await POST(request({ action: "verify", code: "123456" }))).status).toBe(400);
    expect((await POST(request({ action: "verify", code: "123456" }))).status).toBe(429);
    const result = await POST(request({ action: "verify", code: "123456" }));
    expect(result.status).toBe(200);
    expect(result.headers.get("cache-control")).toContain("no-store");
    expect(await result.json()).toEqual({ ok: true, recoveryCodes: ["test-code"] });
  });
});
