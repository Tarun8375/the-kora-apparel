-- Additive ordering only; all existing media and references are preserved.
ALTER TABLE "Media" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
CREATE INDEX "Media_status_sortOrder_createdAt_idx" ON "Media"("status", "sortOrder", "createdAt");
