import { describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ requireAdmin: vi.fn() }));
vi.mock("@/server/auth/guards", () => {
  class AuthorizationError extends Error {}
  return { AuthorizationError, requireAdmin: mock.requireAdmin };
});
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
import { AuthorizationError } from "@/server/auth/guards";
import { GET, POST } from "@/app/api/admin/products/route";

describe("product API", () => {
  it("rejects unauthorized read and create", async () => {
    for (const handler of [GET, POST]) {
      mock.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
      expect((await handler(new Request("http://localhost/api/admin/products"))).status).toBe(403);
    }
  });
});
