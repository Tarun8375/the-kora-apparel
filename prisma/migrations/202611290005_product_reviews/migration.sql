CREATE TABLE "ProductReview" ("id" TEXT NOT NULL, "productId" TEXT NOT NULL, "customerId" TEXT NOT NULL, "rating" INTEGER NOT NULL, "body" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'PENDING', "mediaId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "ProductReview_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "ProductReview_productId_customerId_key" ON "ProductReview"("productId","customerId");
CREATE INDEX "ProductReview_productId_status_createdAt_idx" ON "ProductReview"("productId","status","createdAt");
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
