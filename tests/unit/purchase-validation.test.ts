import { describe, expect, it } from "vitest";
import { validateVariantPurchase } from "@/server/commerce/purchase-validation";

describe("variant purchase validation", () => {
  it("allows only available published variants", () => expect(validateVariantPurchase({ product: { status: "PUBLISHED" }, inventory: { onHand: 4, reserved: 1 } }, 3)).toBe(3));
  it("rejects unpublished and unavailable variants", () => {
    expect(() => validateVariantPurchase({ product: { status: "DRAFT" }, inventory: { onHand: 8, reserved: 0 } }, 1)).toThrow("unavailable");
    expect(() => validateVariantPurchase({ product: { status: "PUBLISHED" }, inventory: { onHand: 2, reserved: 2 } }, 1)).toThrow("unavailable");
  });
});
