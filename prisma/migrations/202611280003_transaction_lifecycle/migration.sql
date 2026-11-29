ALTER TABLE "StockReservation" ADD COLUMN "orderId" TEXT;
ALTER TABLE "StockReservation" ADD COLUMN "idempotencyKey" TEXT;
ALTER TABLE "Order" ADD COLUMN "billingSnapshot" JSONB;
ALTER TABLE "Order" ADD COLUMN "idempotencyKey" TEXT;
ALTER TABLE "Order" ADD COLUMN "couponCodeSnapshot" TEXT;
ALTER TABLE "Payment" ADD COLUMN "providerOrderId" TEXT;
ALTER TABLE "Payment" ADD COLUMN "providerPaymentId" TEXT;
ALTER TABLE "Payment" ADD COLUMN "failureReason" TEXT;
ALTER TABLE "Payment" ADD COLUMN "capturedAt" TIMESTAMP(3);

CREATE TABLE "OrderStatusHistory" (
  "id" TEXT NOT NULL, "orderId" TEXT NOT NULL, "status" "OrderStatus" NOT NULL,
  "paymentStatus" "PaymentStatus" NOT NULL, "fulfillmentStatus" "FulfillmentStatus" NOT NULL,
  "note" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OrderStatusHistory_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CommerceSettings" (
  "id" TEXT NOT NULL DEFAULT 'default', "standardShippingPaise" INTEGER,
  "freeShippingThresholdPaise" INTEGER, "supportedLocations" JSONB, "taxMode" TEXT NOT NULL DEFAULT 'UNCONFIGURED',
  "businessName" TEXT, "gstRegistrationNumber" TEXT, "razorpayEnabled" BOOLEAN NOT NULL DEFAULT false,
  "codEnabled" BOOLEAN NOT NULL DEFAULT false, "reservationMinutes" INTEGER NOT NULL DEFAULT 15, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CommerceSettings_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CommerceTaxRule" (
  "id" TEXT NOT NULL, "productId" TEXT, "collectionId" TEXT, "rateBasisPoints" INTEGER NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "CommerceTaxRule_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Coupon" (
  "id" TEXT NOT NULL, "code" TEXT NOT NULL, "type" TEXT NOT NULL, "valuePaiseOrBasisPoints" INTEGER NOT NULL,
  "minimumOrderPaise" INTEGER, "maximumDiscountPaise" INTEGER, "startsAt" TIMESTAMP(3), "expiresAt" TIMESTAMP(3),
  "usageLimit" INTEGER, "usageCount" INTEGER NOT NULL DEFAULT 0, "eligibleCustomerIds" JSONB, "productIds" JSONB,
  "collectionIds" JSONB, "enabled" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CouponRedemption" (
  "id" TEXT NOT NULL, "couponId" TEXT NOT NULL, "customerId" TEXT NOT NULL, "orderId" TEXT NOT NULL,
  "discountPaise" INTEGER NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CouponRedemption_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");
CREATE UNIQUE INDEX "Payment_providerOrderId_key" ON "Payment"("providerOrderId");
CREATE UNIQUE INDEX "Payment_providerPaymentId_key" ON "Payment"("providerPaymentId");
CREATE INDEX "OrderStatusHistory_orderId_createdAt_idx" ON "OrderStatusHistory"("orderId", "createdAt");
CREATE INDEX "CommerceTaxRule_productId_collectionId_enabled_idx" ON "CommerceTaxRule"("productId", "collectionId", "enabled");
CREATE UNIQUE INDEX "Coupon_code_key" ON "Coupon"("code");
CREATE INDEX "CouponRedemption_couponId_customerId_idx" ON "CouponRedemption"("couponId", "customerId");
CREATE UNIQUE INDEX "CouponRedemption_orderId_key" ON "CouponRedemption"("orderId");
CREATE UNIQUE INDEX "StockReservation_stockId_idempotencyKey_key" ON "StockReservation"("stockId", "idempotencyKey");
CREATE INDEX "StockReservation_orderId_idx" ON "StockReservation"("orderId");
ALTER TABLE "StockReservation" ADD CONSTRAINT "StockReservation_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrderStatusHistory" ADD CONSTRAINT "OrderStatusHistory_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CouponRedemption" ADD CONSTRAINT "CouponRedemption_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
