-- Persist only a customer-entered coupon code on the cart. Eligibility and value are recalculated server-side.
ALTER TABLE "Cart" ADD COLUMN "couponCode" TEXT;
