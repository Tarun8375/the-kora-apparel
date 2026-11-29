ALTER TABLE "Product" ADD COLUMN "costPaise" INTEGER,
ADD COLUMN "weightGrams" INTEGER,
ADD COLUMN "lengthMm" INTEGER,
ADD COLUMN "widthMm" INTEGER,
ADD COLUMN "heightMm" INTEGER,
ADD COLUMN "seoTitle" TEXT,
ADD COLUMN "seoDescription" TEXT;
ALTER TABLE "InventoryStock" ADD COLUMN "lowStockThreshold" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "Category" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE', "sortOrder" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Category_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
CREATE TABLE "Collection" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE', "sortOrder" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Collection_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Collection_name_key" ON "Collection"("name");
CREATE UNIQUE INDEX "Collection_slug_key" ON "Collection"("slug");
CREATE TABLE "ProductCategory" ("productId" TEXT NOT NULL, "categoryId" TEXT NOT NULL, CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("productId","categoryId"));
CREATE TABLE "ProductCollection" ("productId" TEXT NOT NULL, "collectionId" TEXT NOT NULL, CONSTRAINT "ProductCollection_pkey" PRIMARY KEY ("productId","collectionId"));
CREATE TABLE "ProductAttribute" ("id" TEXT NOT NULL, "name" TEXT NOT NULL, "status" "RecordStatus" NOT NULL DEFAULT 'ACTIVE', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "ProductAttribute_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "ProductAttribute_name_key" ON "ProductAttribute"("name");
CREATE TABLE "ProductAttributeValue" ("productId" TEXT NOT NULL, "attributeId" TEXT NOT NULL, "value" TEXT NOT NULL, CONSTRAINT "ProductAttributeValue_pkey" PRIMARY KEY ("productId","attributeId"));
CREATE TABLE "ProductMedia" ("id" TEXT NOT NULL, "productId" TEXT NOT NULL, "mediaId" TEXT NOT NULL, "position" INTEGER NOT NULL, "altText" TEXT, CONSTRAINT "ProductMedia_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "ProductMedia_productId_position_key" ON "ProductMedia"("productId","position");
CREATE UNIQUE INDEX "ProductMedia_productId_mediaId_key" ON "ProductMedia"("productId","mediaId");
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductCollection" ADD CONSTRAINT "ProductCollection_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductCollection" ADD CONSTRAINT "ProductCollection_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductAttributeValue" ADD CONSTRAINT "ProductAttributeValue_attributeId_fkey" FOREIGN KEY ("attributeId") REFERENCES "ProductAttribute"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductMedia" ADD CONSTRAINT "ProductMedia_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductMedia" ADD CONSTRAINT "ProductMedia_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
