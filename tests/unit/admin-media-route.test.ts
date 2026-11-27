import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ requireAdmin: vi.fn(), transaction: vi.fn() }));
vi.mock("@/server/auth/guards", () => {
  class AuthorizationError extends Error {}
  return { AuthorizationError, requireAdmin: mocks.requireAdmin };
});
vi.mock("@/lib/prisma", () => ({ prisma: { $transaction: mocks.transaction } }));
vi.mock("@/server/media/cloudinary", () => ({ uploadImage: vi.fn() }));
import { AuthorizationError } from "@/server/auth/guards";
import { GET, POST } from "@/app/api/admin/media/route";
import { PATCH } from "@/app/api/admin/media/[id]/route";
import { POST as reorder } from "@/app/api/admin/media/reorder/route";

describe("admin media API", () => {
  it("rejects unauthorized callers before querying the database", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
    const response = await GET(new Request("http://localhost/api/admin/media"));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
  it("rejects unauthorized uploads before reading the body", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
    const response = await POST(new Request("http://localhost/api/admin/media", { method: "POST", body: "not an image" }));
    expect(response.status).toBe(403);
  });
  it("rejects unauthorized metadata edits", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
    const response = await PATCH(new Request("http://localhost/api/admin/media/id", { method: "PATCH", body: "{}" }), { params: Promise.resolve({ id: "id" }) });
    expect(response.status).toBe(403);
  });
  it("rejects unauthorized reordering before querying the database", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
    const response = await reorder(new Request("http://localhost/api/admin/media/reorder", { method: "POST", body: "{}" }));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});
