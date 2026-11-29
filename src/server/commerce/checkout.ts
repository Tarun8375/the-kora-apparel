import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class CheckoutError extends Error {}
type Tx = Prisma.TransactionClient;

const variantInclude = { product: { include: { collections: true } }, inventory: true, globalSize: true, productColor: { include: { color: true } } } as const;

function orderNumber() {
  const day = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `KOR-${day}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function getOrCreateCustomer(userId: string) {
  return prisma.customer.upsert({ where: { userId }, update: {}, create: { userId } });
}

export async function checkoutPreview(customerId: string, addressId?: string, couponCode?: string) {
  const cart = await prisma.cart.findFirst({ where: { customerId, state: "ACTIVE" }, include: { items: { include: { variant: { include: variantInclude } } } } });
  if (!cart?.items.length) throw new CheckoutError("Your bag is empty.");
  const address = addressId ? await prisma.customerAddress.findFirst({ where: { id: addressId, customerId } }) : null;
  const settings = await prisma.commerceSettings.findUnique({ where: { id: "default" } });
  const lines = cart.items.map(item => {
    const variant = item.variant;
    const available = (variant.inventory?.onHand ?? 0) - (variant.inventory?.reserved ?? 0);
    if (variant.product.status !== "PUBLISHED" || !variant.enabled || !variant.inventory || item.quantity > available) throw new CheckoutError(`${variant.sku} is no longer available in the requested quantity.`);
    const unitPricePaise = variant.pricePaise ?? variant.product.salePricePaise ?? variant.product.regularPricePaise;
    return { cartItemId: item.id, variantId: variant.id, sku: variant.sku, title: variant.product.title, color: variant.productColor?.color.name ?? null, size: variant.globalSize?.label ?? null, quantity: item.quantity, unitPricePaise, lineTotalPaise: unitPricePaise * item.quantity, productId: variant.productId, collectionIds: variant.product.collections.map(x => x.collectionId) };
  });
  const subtotalPaise = lines.reduce((total, line) => total + line.lineTotalPaise, 0);
  if (!settings || settings.standardShippingPaise === null || settings.taxMode === "UNCONFIGURED") throw new CheckoutError("Checkout is unavailable until shipping and tax settings are configured.");
  if (address && settings.supportedLocations) {
    const locations = settings.supportedLocations as unknown;
    if (Array.isArray(locations) && locations.length && !locations.some(value => value === address.country || value === address.state || value === address.postalCode)) throw new CheckoutError("This address is not in a supported shipping location.");
  }
  const appliedCoupon = couponCode?.trim() || cart.couponCode || undefined;
  const discountPaise = await discountFor(prisma, customerId, appliedCoupon, subtotalPaise, lines);
  const shippingPaise = settings.freeShippingThresholdPaise !== null && subtotalPaise - discountPaise >= settings.freeShippingThresholdPaise ? 0 : settings.standardShippingPaise;
  const rules = await prisma.commerceTaxRule.findMany({ where: { enabled: true } });
  const basisPoints = Math.max(0, ...rules.filter(rule => !rule.productId || lines.some(line => line.productId === rule.productId)).map(rule => rule.rateBasisPoints));
  const taxable = subtotalPaise - discountPaise + shippingPaise;
  const taxPaise = settings.taxMode === "EXCLUSIVE" ? Math.round(taxable * basisPoints / 10_000) : 0;
  return { lines, subtotalPaise, discountPaise, shippingPaise, taxPaise, totalPaise: taxable + taxPaise, currency: "INR", settings, couponCode: appliedCoupon?.trim().toUpperCase() || null };
}

type Line = { productId: string; collectionIds: string[]; lineTotalPaise: number };
async function discountFor(db: Pick<typeof prisma, "coupon">, customerId: string, rawCode: string | undefined, subtotalPaise: number, lines: Line[]) {
  if (!rawCode) return 0;
  const code = rawCode.trim().toUpperCase();
  const coupon = await db.coupon.findUnique({ where: { code } });
  const now = new Date();
  if (!coupon || !coupon.enabled || (coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt <= now)) throw new CheckoutError("This coupon is not available.");
  if (coupon.minimumOrderPaise !== null && subtotalPaise < coupon.minimumOrderPaise) throw new CheckoutError("This coupon's minimum order value has not been met.");
  const eligible = coupon.eligibleCustomerIds as unknown;
  if (Array.isArray(eligible) && eligible.length && !eligible.includes(customerId)) throw new CheckoutError("This coupon is not available for this customer.");
  const productIds = coupon.productIds as unknown;
  if (Array.isArray(productIds) && productIds.length && !lines.some(line => productIds.includes(line.productId))) throw new CheckoutError("This coupon does not apply to items in this bag.");
  const collectionIds = coupon.collectionIds as unknown;
  if (Array.isArray(collectionIds) && collectionIds.length && !lines.some(line => line.collectionIds.some(id => collectionIds.includes(id)))) throw new CheckoutError("This coupon does not apply to items in this bag.");
  const raw = coupon.type === "PERCENTAGE" ? Math.floor(subtotalPaise * coupon.valuePaiseOrBasisPoints / 10_000) : coupon.valuePaiseOrBasisPoints;
  return Math.max(0, Math.min(subtotalPaise, coupon.maximumDiscountPaise ?? raw, raw));
}

export async function createOrder(customerId: string, addressId: string, idempotencyKey: string, couponCode?: string) {
  return prisma.$transaction(async tx => {
    const existing = await tx.order.findFirst({ where: { customerId, idempotencyKey }, include: { payments: true } });
    if (existing) return existing;
    const address = await tx.customerAddress.findFirst({ where: { id: addressId, customerId } });
    if (!address) throw new CheckoutError("Select one of your saved addresses.");
    const preview = await checkoutPreviewInTransaction(tx, customerId, addressId, couponCode);
    const order = await tx.order.create({ data: {
      number: orderNumber(), customerId, idempotencyKey, couponCodeSnapshot: preview.couponCode,
      subtotalPaise: preview.subtotalPaise, discountPaise: preview.discountPaise, shippingPaise: preview.shippingPaise, taxPaise: preview.taxPaise, totalPaise: preview.totalPaise,
      status: "PENDING_PAYMENT", paymentStatus: "PENDING", fulfillmentStatus: "UNFULFILLED", addressSnapshot: address, billingSnapshot: address,
      items: { create: preview.lines.map(line => ({ variantId: line.variantId, skuSnapshot: line.sku, titleSnapshot: line.title, colorSnapshot: line.color, sizeSnapshot: line.size, unitPricePaise: line.unitPricePaise, quantity: line.quantity })) },
      statusHistory: { create: { status: "PENDING_PAYMENT", paymentStatus: "PENDING", fulfillmentStatus: "UNFULFILLED", note: "Order created; awaiting payment." } },
    }, include: { payments: true } });
    for (const line of preview.lines) {
      const stock = await tx.inventoryStock.findUnique({ where: { variantId: line.variantId } });
      if (!stock) throw new CheckoutError("Inventory is unavailable for an item in your bag.");
      const reserved = await tx.inventoryStock.updateMany({ where: { id: stock.id, onHand: { gte: stock.reserved + line.quantity } }, data: { reserved: { increment: line.quantity } } });
      if (reserved.count !== 1) throw new CheckoutError(`${line.sku} sold out while checkout was being prepared.`);
      await tx.stockReservation.create({ data: { stockId: stock.id, orderId: order.id, idempotencyKey, quantity: line.quantity, expiresAt: new Date(Date.now() + preview.settings.reservationMinutes * 60_000) } });
    }
    if (preview.couponCode) {
      const coupon = await tx.coupon.findUniqueOrThrow({ where: { code: preview.couponCode } });
      const incremented = coupon.usageLimit === null ? await tx.coupon.updateMany({ where: { id: coupon.id }, data: { usageCount: { increment: 1 } } }) : await tx.coupon.updateMany({ where: { id: coupon.id, usageCount: { lt: coupon.usageLimit } }, data: { usageCount: { increment: 1 } } });
      if (incremented.count !== 1) throw new CheckoutError("This coupon has reached its usage limit.");
      await tx.couponRedemption.create({ data: { couponId: coupon.id, customerId, orderId: order.id, discountPaise: preview.discountPaise } });
    }
    return order;
  }, { isolationLevel: "Serializable" });
}

async function checkoutPreviewInTransaction(tx: Tx, customerId: string, addressId: string, couponCode?: string) {
  // Re-run the authoritative calculation through the transaction's client.
  const cart = await tx.cart.findFirst({ where: { customerId, state: "ACTIVE" }, include: { items: { include: { variant: { include: variantInclude } } } } });
  if (!cart?.items.length) throw new CheckoutError("Your bag is empty.");
  const address = await tx.customerAddress.findFirst({ where: { id: addressId, customerId } });
  const settings = await tx.commerceSettings.findUnique({ where: { id: "default" } });
  if (!address || !settings || settings.standardShippingPaise === null || settings.taxMode === "UNCONFIGURED") throw new CheckoutError("Checkout configuration is incomplete.");
  const lines = cart.items.map(item => { const v = item.variant, available = (v.inventory?.onHand ?? 0) - (v.inventory?.reserved ?? 0); if (v.product.status !== "PUBLISHED" || !v.enabled || !v.inventory || item.quantity > available) throw new CheckoutError(`${v.sku} is unavailable.`); const unitPricePaise = v.pricePaise ?? v.product.salePricePaise ?? v.product.regularPricePaise; return { variantId: v.id, sku: v.sku, title: v.product.title, color: v.productColor?.color.name ?? null, size: v.globalSize?.label ?? null, quantity: item.quantity, unitPricePaise, lineTotalPaise: unitPricePaise * item.quantity, productId: v.productId, collectionIds: v.product.collections.map(x => x.collectionId) }; });
  const subtotalPaise = lines.reduce((n, line) => n + line.lineTotalPaise, 0);
  const appliedCoupon = couponCode?.trim() || cart.couponCode || undefined;
  const discountPaise = await discountFor(tx, customerId, appliedCoupon, subtotalPaise, lines);
  const shippingPaise = settings.freeShippingThresholdPaise !== null && subtotalPaise - discountPaise >= settings.freeShippingThresholdPaise ? 0 : settings.standardShippingPaise;
  const rules = await tx.commerceTaxRule.findMany({ where: { enabled: true } }); const bp = Math.max(0, ...rules.filter(r => !r.productId || lines.some(l => l.productId === r.productId)).map(r => r.rateBasisPoints));
  const taxPaise = settings.taxMode === "EXCLUSIVE" ? Math.round((subtotalPaise - discountPaise + shippingPaise) * bp / 10_000) : 0;
  return { lines, subtotalPaise, discountPaise, shippingPaise, taxPaise, totalPaise: subtotalPaise - discountPaise + shippingPaise + taxPaise, settings, couponCode: appliedCoupon?.trim().toUpperCase() || null };
}

export async function releaseExpiredReservations() {
  return prisma.$transaction(async tx => {
    const reservations = await tx.stockReservation.findMany({ where: { releasedAt: null, expiresAt: { lte: new Date() }, OR: [{ orderId: null }, { order: { paymentStatus: { not: "CAPTURED" } } }] } });
    for (const reservation of reservations) {
      const updated = await tx.stockReservation.updateMany({ where: { id: reservation.id, releasedAt: null }, data: { releasedAt: new Date() } });
      if (updated.count) { await tx.inventoryStock.update({ where: { id: reservation.stockId }, data: { reserved: { decrement: reservation.quantity } } }); await tx.stockMovement.create({ data: { stockId: reservation.stockId, delta: 0, reason: "RESERVATION_RELEASE", reference: reservation.orderId ?? reservation.id } }); }
    }
    return reservations.length;
  });
}
