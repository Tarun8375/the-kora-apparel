BEGIN;
ALTER TABLE "Media" ADD COLUMN "unusedSince" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Media" DROP CONSTRAINT "Media_status_check";
ALTER TABLE "Media" ADD CONSTRAINT "Media_status_check"
  CHECK (status IN ('PENDING', 'READY', 'FAILED', 'DELETING', 'DELETED'));

CREATE TABLE "MediaReference" (
  "mediaId" TEXT NOT NULL REFERENCES "Media"(id) ON DELETE RESTRICT,
  source TEXT NOT NULL CHECK (source IN ('POSTGRESQL','MONGODB')),
  "entityType" TEXT NOT NULL, "entityId" TEXT NOT NULL, field TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','RESERVED')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (source, "entityType", "entityId", field, "mediaId")
);
CREATE INDEX "MediaReference_mediaId_status_idx" ON "MediaReference" ("mediaId",status);

-- A reference writer and a lifecycle operation must acquire the same asset row.
CREATE FUNCTION kora_guard_reference() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE "Media" SET "unusedSince" = CURRENT_TIMESTAMP WHERE id = OLD."mediaId";
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW."mediaId" <> OLD."mediaId" THEN
    RAISE EXCEPTION 'Remove the old reference and insert the new one';
  END IF;
  PERFORM 1 FROM "Media" WHERE id = NEW."mediaId" AND status = 'READY' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Media is unavailable for referencing'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER kora_guard_reference BEFORE INSERT OR UPDATE OR DELETE ON "MediaReference"
  FOR EACH ROW EXECUTE FUNCTION kora_guard_reference();

CREATE FUNCTION kora_product_media_reference() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE asset TEXT;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM "MediaReference" WHERE source = 'POSTGRESQL' AND "entityType" = TG_TABLE_NAME
      AND "entityId" = OLD.id AND field = TG_ARGV[0];
  END IF;
  IF TG_OP <> 'DELETE' THEN
    asset := to_jsonb(NEW)->>TG_ARGV[0];
    IF asset IS NOT NULL THEN
      INSERT INTO "MediaReference" ("mediaId",source,"entityType","entityId",field,status)
      VALUES (asset,'POSTGRESQL',TG_TABLE_NAME,NEW.id,TG_ARGV[0],'ACTIVE');
    END IF;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER kora_primary_media AFTER INSERT OR UPDATE OF "primaryMediaId", id OR DELETE ON "ProductColor"
  FOR EACH ROW EXECUTE FUNCTION kora_product_media_reference('primaryMediaId');
CREATE TRIGGER kora_gallery_media AFTER INSERT OR UPDATE OF "mediaId", id OR DELETE ON "ProductColorMedia"
  FOR EACH ROW EXECUTE FUNCTION kora_product_media_reference('mediaId');
INSERT INTO "MediaReference" ("mediaId",source,"entityType","entityId",field,status)
  SELECT "primaryMediaId",'POSTGRESQL','ProductColor',id,'primaryMediaId','ACTIVE' FROM "ProductColor" WHERE "primaryMediaId" IS NOT NULL
  UNION ALL SELECT "mediaId",'POSTGRESQL','ProductColorMedia',id,'mediaId','ACTIVE' FROM "ProductColorMedia";
COMMIT;
