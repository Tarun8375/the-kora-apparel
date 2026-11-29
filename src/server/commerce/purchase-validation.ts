import "server-only";

export type PurchasableVariant = { product: { status: string }; inventory: { onHand: number; reserved: number } | null };
export function validateVariantPurchase(variant: PurchasableVariant, quantity: number) {
  const available = Math.max(0, (variant.inventory?.onHand ?? 0) - (variant.inventory?.reserved ?? 0));
  if (variant.product.status !== "PUBLISHED" || !variant.inventory || available < quantity) throw new Error("This variant is unavailable in the requested quantity.");
  return available;
}
