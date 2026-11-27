import "server-only";
import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { createTotp, decryptMfaSecret, encryptMfaSecret, generateRecoveryCode, hashRecoveryCode, parseMfaKey, validateTotp, verifyRecoveryCode } from "./mfa-crypto";
import type { Prisma } from "@prisma/client";

export function sessionHash(sessionId: string) {
  return createHmac("sha256", env.AUTH_SECRET).update(sessionId).digest("hex");
}

/** Atomic database-backed limit; each enrollment or challenge attempt consumes one slot. */
export async function consumeAttempt(userId: string, client: Pick<Prisma.TransactionClient, "$queryRaw"> = prisma) {
  const rows = await client.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "AdminMfaAttempt" ("userId", "attempts", "windowStart") VALUES (${userId}, 1, NOW())
    ON CONFLICT ("userId") DO UPDATE SET
      "attempts" = CASE WHEN "AdminMfaAttempt"."windowStart" < NOW() - INTERVAL '10 minutes' THEN 1 ELSE "AdminMfaAttempt"."attempts" + 1 END,
      "windowStart" = CASE WHEN "AdminMfaAttempt"."windowStart" < NOW() - INTERVAL '10 minutes' THEN NOW() ELSE "AdminMfaAttempt"."windowStart" END
    RETURNING "attempts"`;
  if (!rows[0] || rows[0].attempts > 8) throw new Error("RATE_LIMITED");
}

export async function beginEnrollment(userId: string, sessionId: string, email: string) {
  await consumeAttempt(userId);
  const key = parseMfaKey(env.ADMIN_MFA_ENCRYPTION_KEY);
  const binding = sessionHash(sessionId);
  const existing = await prisma.adminMfa.findUnique({ where: { userId } });
  if (existing?.enabledAt) throw new Error("ALREADY_ENROLLED");
  if (existing && existing.enrollmentSessionHash !== binding) throw new Error("ENROLLMENT_IN_PROGRESS");
  const secret = existing ? decryptMfaSecret(existing.secretCiphertext, key) : createTotp(email).secret.base32;
  if (!existing) await prisma.adminMfa.create({ data: { userId, secretCiphertext: encryptMfaSecret(secret, key), enrollmentSessionHash: binding } });
  return { secret, uri: createTotp(email, secret).toString() };
}

export async function verifyMfa(userId: string, sessionId: string, input: string) {
  await consumeAttempt(userId);
  const binding = sessionHash(sessionId);
  const key = parseMfaKey(env.ADMIN_MFA_ENCRYPTION_KEY);
  return prisma.$transaction(async tx => {
    // Serialize code consumption, TOTP replay checks and enrollment for this administrator.
    await tx.$queryRaw`SELECT id FROM "AdminMfa" WHERE "userId" = ${userId} FOR UPDATE`;
    const mfa = await tx.adminMfa.findUnique({ where: { userId }, include: { recoveryCodes: { where: { usedAt: null } } } });
    if (!mfa || (!mfa.enabledAt && mfa.enrollmentSessionHash !== binding)) return null;
    const now = Date.now();
    const secret = decryptMfaSecret(mfa.secretCiphertext, key);
    const offset = validateTotp(secret, input, now);
    let accepted = false;
    if (offset !== null) {
      const step = BigInt(Math.floor(now / 30_000) + offset);
      if (mfa.lastUsedStep === null || step > mfa.lastUsedStep) {
        await tx.adminMfa.update({ where: { id: mfa.id }, data: { lastUsedStep: step } });
        accepted = true;
      }
    } else if (mfa.enabledAt && /^[a-f0-9]{32}$/.test(input)) {
      const code = mfa.recoveryCodes.find(record => verifyRecoveryCode(input, record.codeHash));
      if (code) { await tx.adminRecoveryCode.update({ where: { id: code.id }, data: { usedAt: new Date(now) } }); accepted = true; }
    }
    if (!accepted) return null;
    let recoveryCodes: string[] | undefined;
    if (!mfa.enabledAt) {
      recoveryCodes = Array.from({ length: 10 }, generateRecoveryCode);
      await tx.adminRecoveryCode.createMany({ data: recoveryCodes.map(code => ({ mfaId: mfa.id, codeHash: hashRecoveryCode(code) })) });
      await tx.adminMfa.update({ where: { id: mfa.id }, data: { enabledAt: new Date(now), enrollmentSessionHash: null } });
    }
    await tx.adminMfaGrant.upsert({ where: { sessionHash: binding }, create: { mfaId: mfa.id, sessionHash: binding, expiresAt: new Date(now + 30 * 60_000) }, update: { mfaId: mfa.id, expiresAt: new Date(now + 30 * 60_000) } });
    return { recoveryCodes };
  }, { timeout: 20_000 });
}
