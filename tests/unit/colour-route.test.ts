import { describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ requireAdmin: vi.fn() }));
vi.mock("@/server/auth/guards", () => {
  class AuthorizationError extends Error {}
  return { AuthorizationError, requireAdmin: mock.requireAdmin };
});
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
import { AuthorizationError } from "@/server/auth/guards";
import { GET, POST, PATCH } from "@/app/api/admin/colours/route";

describe("colour API authorization", () => {
  it("rejects unauthenticated access for all operations", async () => {
    for (const handler of [GET, POST, PATCH]) {
      mock.requireAdmin.mockRejectedValueOnce(new AuthorizationError());
      const response = await handler(new Request("http://localhost/api/admin/colours"));
      expect(response.status).toBe(403);
    }
  });
});
