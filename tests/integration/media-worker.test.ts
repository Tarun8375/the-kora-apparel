import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ query: vi.fn(), updateMany: vi.fn(), coordinated: vi.fn(), apply: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { $queryRaw: mock.query, backgroundJob: { updateMany: mock.updateMany } } }));
vi.mock("@/server/media/registry", () => ({ coordinated: mock.coordinated, applyCmsEdit: mock.apply }));
import { processMediaJob } from "@/server/media/worker";

describe("CMS synchronization worker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mock.query.mockResolvedValue([{ id: "job", attempts: 1 }]);
    mock.updateMany.mockResolvedValue({ count: 1 });
  });
  it("retains reservations and retries after synchronization fails", async () => {
    mock.coordinated.mockRejectedValue(new Error("Mongo unavailable"));
    expect(await processMediaJob()).toBe(true);
    expect(mock.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: "PENDING", lastError: expect.any(String) }),
    }));
  });
  it("marks repeatedly failed jobs dead for manual recovery", async () => {
    mock.query.mockResolvedValue([{ id: "job", attempts: 5 }]);
    mock.coordinated.mockRejectedValue(new Error("Mongo unavailable"));
    await processMediaJob();
    expect(mock.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: "DEAD" }) }));
  });
  it("does not apply a job after its lease is lost", async () => {
    mock.coordinated.mockImplementation(async callback => callback({ $queryRaw: vi.fn().mockResolvedValue([]) }));
    await processMediaJob();
    expect(mock.apply).not.toHaveBeenCalled();
  });
});
