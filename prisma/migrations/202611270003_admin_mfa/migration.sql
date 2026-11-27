ALTER TABLE "AdminMfa" ADD COLUMN "lastUsedStep" BIGINT;
CREATE TABLE "AdminRecoveryCode" (
  "id" TEXT NOT NULL,
  "mfaId" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "usedAt" TIMESTAMP(3),
  CONSTRAINT "AdminRecoveryCode_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdminRecoveryCode_mfaId_fkey" FOREIGN KEY ("mfaId") REFERENCES "AdminMfa"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "AdminRecoveryCode_mfaId_usedAt_idx" ON "AdminRecoveryCode"("mfaId", "usedAt");
CREATE TABLE "AdminMfaGrant" (
  "id" TEXT NOT NULL,
  "mfaId" TEXT NOT NULL,
  "sessionHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminMfaGrant_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdminMfaGrant_mfaId_fkey" FOREIGN KEY ("mfaId") REFERENCES "AdminMfa"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AdminMfaGrant_sessionHash_key" ON "AdminMfaGrant"("sessionHash");
CREATE INDEX "AdminMfaGrant_expiresAt_idx" ON "AdminMfaGrant"("expiresAt");
CREATE TABLE "AdminMfaAttempt" (
  "userId" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "windowStart" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lockedUntil" TIMESTAMP(3),
  CONSTRAINT "AdminMfaAttempt_pkey" PRIMARY KEY ("userId")
);
