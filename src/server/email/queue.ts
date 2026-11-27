import "server-only";
import { prisma } from "@/lib/prisma";
import { emailSchema, sendEmail, type EmailMessage } from "./service";

// Call within the same transaction as the order/payment state change.
export async function enqueueEmail(tx: Pick<typeof prisma, "backgroundJob">, deduplicationKey: string, message: EmailMessage) {
  return tx.backgroundJob.create({ data: { type: "EMAIL", deduplicationKey, payload: emailSchema.parse(message) } });
}

export async function processEmailJob() {
  const leaseUntil = new Date(Date.now() + 120_000);
  const jobs = await prisma.$queryRaw<Array<{ id: string; payload: unknown; attempts: number }>>`
    UPDATE "BackgroundJob" SET status = 'RUNNING', "leaseUntil" = ${leaseUntil}, attempts = attempts + 1, "updatedAt" = NOW()
    WHERE id = (SELECT id FROM "BackgroundJob" WHERE type = 'EMAIL' AND ((status = 'PENDING' AND "availableAt" <= NOW()) OR (status = 'RUNNING' AND "leaseUntil" < NOW())) ORDER BY "availableAt" FOR UPDATE SKIP LOCKED LIMIT 1)
    RETURNING id, payload, attempts`;
  const job = jobs[0];
  if (!job) return false;
  try {
    const result = await sendEmail(emailSchema.parse(job.payload));
    await prisma.backgroundJob.updateMany({ where: { id: job.id, status: "RUNNING", leaseUntil }, data: { status: "SUCCEEDED", leaseUntil: null, lastError: null } });
    console.info("Email job delivered", { jobId: job.id, transport: result.transport, messageId: result.messageId });
  } catch {
    const dead = job.attempts >= 5;
    await prisma.backgroundJob.updateMany({ where: { id: job.id, status: "RUNNING", leaseUntil }, data: { status: dead ? "DEAD" : "PENDING", leaseUntil: null, lastError: "Email delivery failed; inspect provider configuration.", availableAt: new Date(Date.now() + Math.min(3600, 30 * 2 ** (job.attempts - 1)) * 1000) } });
    console.error("Email job failed", { jobId: job.id, attempt: job.attempts, dead });
  }
  return true;
}
