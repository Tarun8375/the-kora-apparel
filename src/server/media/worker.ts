import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { applyCmsEdit, coordinated } from "./registry";

const payloadSchema = z.object({ editId: z.string().regex(/^[0-9a-f]{24}$/) }).strict();

/** Runs one CMS synchronization job. Failed jobs retain their reservations. */
export async function processMediaJob() {
  const leaseUntil = new Date(Date.now() + 120_000);
  const jobs = await prisma.$queryRaw<Array<{ id: string; attempts: number }>>`
    UPDATE "BackgroundJob" SET status = 'RUNNING', "leaseUntil" = ${leaseUntil},
      attempts = attempts + 1, "updatedAt" = NOW()
    WHERE id = (SELECT id FROM "BackgroundJob" WHERE type = 'MEDIA_CMS'
      AND ((status = 'PENDING' AND "availableAt" <= NOW()) OR
        (status = 'RUNNING' AND "leaseUntil" < NOW()))
      ORDER BY "availableAt" FOR UPDATE SKIP LOCKED LIMIT 1)
    RETURNING id, attempts`;
  const job = jobs[0];
  if (!job) return false;
  try {
    await coordinated(async tx => {
      const locked = await tx.$queryRaw<Array<{ payload: unknown }>>`
        SELECT payload FROM "BackgroundJob" WHERE id = ${job.id} AND status = 'RUNNING'
          AND "leaseUntil" = ${leaseUntil} FOR UPDATE`;
      if (!locked[0]) return;
      const { editId } = payloadSchema.parse(locked[0].payload);
      await applyCmsEdit(tx, editId);
      await tx.backgroundJob.update({ where: { id: job.id }, data: { status: "SUCCEEDED", leaseUntil: null, lastError: null } });
    });
  } catch {
    const dead = job.attempts >= 5;
    await prisma.backgroundJob.updateMany({
      where: { id: job.id, status: "RUNNING", leaseUntil },
      data: { status: dead ? "DEAD" : "PENDING", leaseUntil: null,
        lastError: "CMS synchronization failed; references remain reserved.",
        availableAt: new Date(Date.now() + Math.min(3600, 30 * 2 ** (job.attempts - 1)) * 1000) },
    });
  }
  return true;
}

export async function retryFailedMediaJob(id: string) {
  return prisma.backgroundJob.updateMany({
    where: { id, type: "MEDIA_CMS", status: "DEAD" },
    data: { status: "PENDING", attempts: 0, availableAt: new Date(), leaseUntil: null, lastError: null },
  });
}
