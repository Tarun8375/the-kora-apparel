ALTER TABLE "ReturnRequestItem" ADD COLUMN "acceptedQuantity" INTEGER;
ALTER TABLE "ReturnRequestItem" ADD COLUMN "damagedQuantity" INTEGER;
ALTER TABLE "ReturnRequestItem" ADD COLUMN "nonRestockableQuantity" INTEGER;
ALTER TABLE "ReturnRequestItem" ADD COLUMN "restockQuantity" INTEGER;
ALTER TABLE "ReturnRequestItem" ADD COLUMN "inspectedAt" TIMESTAMP(3);
ALTER TABLE "ReturnRequestItem" ADD COLUMN "restoredAt" TIMESTAMP(3);
