import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { CheckoutError } from "./checkout";

const keys = () => {
  const keyId = process.env.RAZORPAY_KEY_ID, keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new CheckoutError("Online payments are not configured.");
  return { keyId, keySecret };
};
const equalHmac = (body: string, signature: string, secret: string) => { const expected = createHmac("sha256", secret).update(body).digest("hex"); return Buffer.byteLength(expected) === Buffer.byteLength(signature) && timingSafeEqual(Buffer.from(expected), Buffer.from(signature)); };

export async function createRazorpayOrder(customerId: string, orderId: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, customerId }, include: { payments: true } });
  if (!order) throw new CheckoutError("Order not found.");
  if (order.paymentStatus === "CAPTURED") throw new CheckoutError("This order has already been paid.");
  const settings = await prisma.commerceSettings.findUnique({ where: { id: "default" } });
  if (!settings?.razorpayEnabled) throw new CheckoutError("Online payments are not enabled.");
  const { keyId, keySecret } = keys();
  const existing = order.payments.find(payment => payment.provider === "RAZORPAY" && payment.status === "PENDING" && payment.providerOrderId);
  if (existing?.providerOrderId) return { keyId, gatewayOrderId: existing.providerOrderId, amountPaise: order.totalPaise, currency: order.currency, internalOrderId: order.id, number: order.number };
  const gateway = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const created = await gateway.orders.create({ amount: order.totalPaise, currency: order.currency, receipt: order.number, notes: { internal_order_id: order.id } });
  await prisma.payment.create({ data: { orderId: order.id, provider: "RAZORPAY", providerId: `razorpay_order_${created.id}`, providerOrderId: created.id, amountPaise: order.totalPaise, currency: order.currency } });
  return { keyId, gatewayOrderId: created.id, amountPaise: order.totalPaise, currency: order.currency, internalOrderId: order.id, number: order.number };
}

export async function verifyBrowserPayment(customerId: string, input: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
  const order = await prisma.order.findFirst({ where: { id: input.orderId, customerId }, include: { payments: true } });
  if (!order) throw new CheckoutError("Order not found.");
  const payment = order.payments.find(item => item.provider === "RAZORPAY" && item.providerOrderId === input.razorpayOrderId);
  if (!payment) throw new CheckoutError("Payment order does not match this order.");
  const { keySecret } = keys();
  if (!equalHmac(`${input.razorpayOrderId}|${input.razorpayPaymentId}`, input.razorpaySignature, keySecret)) throw new CheckoutError("Payment signature could not be verified.");
  // Browser verification proves callback integrity, but only a captured webhook finalizes inventory.
  await prisma.payment.updateMany({ where: { id: payment.id, providerPaymentId: null }, data: { providerPaymentId: input.razorpayPaymentId, status: "AUTHORIZED" } });
  return { verified: true, orderId: order.id, message: "Payment is being confirmed." };
}

export async function processRazorpayWebhook(rawBody: string, signature: string | null) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature || !equalHmac(rawBody, signature, webhookSecret)) throw new CheckoutError("Webhook signature could not be verified.");
  const payload = JSON.parse(rawBody) as { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string; status?: string } } } };
  const entity = payload.payload?.payment?.entity;
  if (!entity?.id || !entity.order_id) throw new CheckoutError("Webhook has no payment identity.");
  const inserted = await prisma.webhookEvent.create({ data: { provider: "RAZORPAY", providerEventId: entity.id, payload } }).catch(error => { if ((error as { code?: string }).code === "P2002") return null; throw error; });
  if (!inserted) return { duplicate: true };
  if (payload.event === "payment.captured" && entity.status === "captured") await finalizeCapturedPayment(entity.id, entity.order_id, entity.amount, entity.currency);
  else if (payload.event === "payment.failed") await failPayment(entity.id, entity.order_id);
  await prisma.webhookEvent.update({ where: { id: inserted.id }, data: { processedAt: new Date() } });
  return { processed: true };
}

async function finalizeCapturedPayment(paymentId: string, gatewayOrderId: string, amountPaise?: number, currency?: string) {
  await prisma.$transaction(async tx => {
    const payment = await tx.payment.findFirst({ where: { provider: "RAZORPAY", providerOrderId: gatewayOrderId }, include: { order: { include: { reservations: true } } } });
    if (!payment) throw new CheckoutError("Unknown Razorpay order.");
    if (payment.order.paymentStatus === "CAPTURED") return;
    if (payment.amountPaise !== amountPaise || payment.currency !== currency || payment.order.totalPaise !== amountPaise || payment.order.currency !== currency) throw new CheckoutError("Gateway amount or currency does not match the internal order.");
    const active = payment.order.reservations.filter(reservation => !reservation.releasedAt && reservation.expiresAt > new Date());
    if (active.length !== payment.order.reservations.length) {
      await tx.payment.update({ where: { id: payment.id }, data: { providerPaymentId: paymentId, status: "CAPTURED", capturedAt: new Date(), failureReason: "LATE_PAYMENT_REQUIRES_RECONCILIATION_OR_REFUND" } });
      await tx.order.update({ where: { id: payment.orderId }, data: { status: "FAILED" } });
      await tx.orderStatusHistory.create({ data: { orderId: payment.orderId, status: "FAILED", paymentStatus: "CAPTURED", fulfillmentStatus: "UNFULFILLED", note: "Late captured payment requires reconciliation or refund; inventory was not finalized." } });
      return;
    }
    for (const reservation of active) {
      await tx.inventoryStock.update({ where: { id: reservation.stockId }, data: { onHand: { decrement: reservation.quantity }, reserved: { decrement: reservation.quantity } } });
      await tx.stockMovement.create({ data: { stockId: reservation.stockId, delta: -reservation.quantity, reason: "CONFIRMED_SALE", reference: payment.order.number } });
      await tx.stockReservation.update({ where: { id: reservation.id }, data: { releasedAt: new Date() } });
    }
    await tx.payment.update({ where: { id: payment.id }, data: { providerPaymentId: paymentId, status: "CAPTURED", capturedAt: new Date() } });
    await tx.order.update({ where: { id: payment.orderId }, data: { status: "PAID", paymentStatus: "CAPTURED" } });
    await tx.orderStatusHistory.create({ data: { orderId: payment.orderId, status: "PAID", paymentStatus: "CAPTURED", fulfillmentStatus: "UNFULFILLED", note: "Verified Razorpay payment captured." } });
  }, { isolationLevel: "Serializable" });
}
async function failPayment(paymentId: string, gatewayOrderId: string) { await prisma.payment.updateMany({ where: { provider: "RAZORPAY", providerOrderId: gatewayOrderId, status: { in: ["PENDING", "AUTHORIZED"] } }, data: { providerPaymentId: paymentId, status: "FAILED", failureReason: "Gateway reported payment failure." } }); }
