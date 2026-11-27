-- Additive media metadata; existing records remain available.
ALTER TABLE "Media" ADD COLUMN "format" TEXT, ADD COLUMN "bytes" INTEGER, ADD COLUMN "status" TEXT NOT NULL DEFAULT 'READY';
ALTER TABLE "Media" ADD CONSTRAINT "Media_status_check" CHECK ("status" IN ('PENDING', 'READY', 'FAILED'));
ALTER TABLE "Media" ADD CONSTRAINT "Media_bytes_check" CHECK ("bytes" IS NULL OR "bytes" > 0);
