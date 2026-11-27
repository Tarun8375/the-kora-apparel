import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { z } from "zod";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
class BootstrapError extends Error {}

async function main() {
  if (!stdin.isTTY || !stdout.isTTY) throw new BootstrapError("Admin initialization requires an interactive terminal.");
  const rl = createInterface({ input: stdin, output: stdout });
  const prisma = new PrismaClient();
  try {
    const email = z.string().trim().email().parse(await rl.question("Existing verified Google account email: ")).toLowerCase();
    const confirmation = await rl.question(`Grant the first ADMIN role to ${email}? Type INITIALIZE to confirm: `);
    if (confirmation !== "INITIALIZE") { stdout.write("Cancelled.\n"); return; }
    await prisma.$transaction(async (tx) => {
      // A transaction-scoped lock ensures two bootstrap processes cannot both create a first admin.
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(1380211521, 1094995278)`;
      if (await tx.user.count({ where: { role: "ADMIN" } })) throw new BootstrapError("An administrator already exists; bootstrap is disabled.");
      const user = await tx.user.findUnique({ where: { email }, select: { id: true, role: true, accounts: { where: { provider: "google" }, select: { id: true } } } });
      if (!user || user.role !== "USER" || user.accounts.length !== 1) throw new BootstrapError("No eligible existing Google account found. Sign in with the verified owner account first.");
      await tx.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
      await tx.adminAuditLog.create({ data: { actorId: user.id, action: "ADMIN_BOOTSTRAP", target: user.id } });
    });
    stdout.write("First administrator initialized. Sign in at /admin-auth and enroll MFA before accessing the dashboard.\n");
  } finally { rl.close(); await prisma.$disconnect(); }
}

main().catch((error: unknown) => { process.stderr.write(`Admin initialization failed: ${error instanceof BootstrapError ? error.message : "Invalid input or database error."}\n`); process.exitCode = 1; });
