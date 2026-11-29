import { notFound } from "next/navigation";
import { requireAdmin } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";
import { ReturnDetailClient } from "./return-detail-client";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const request = await prisma.returnRequest.findUnique({ where: { id: (await params).id }, include: { customer: { include: { user: { select: { name: true, email: true } } } }, order: { select: { number: true } }, items: true, history: { orderBy: { createdAt: "asc" } } } });
  if (!request) notFound();
  const detail = { id: request.id, reference: request.reference, status: request.status, type: request.type, reason: request.reason, description: request.description, policy: JSON.stringify(request.policySnapshot, null, 2), customer: request.customer.user.name ?? request.customer.user.email ?? "Customer", email: request.customer.user.email ?? "", order: request.order.number, items: request.items.map(item => ({ id: item.id, orderItemId: item.orderItemId, quantity: item.quantity, accepted: item.acceptedQuantity, damaged: item.damagedQuantity, nonRestockable: item.nonRestockableQuantity, restock: item.restockQuantity, restored: Boolean(item.restoredAt) })), history: request.history.map(item => ({ id: item.id, status: item.status, note: item.note, at: item.createdAt.toISOString() })) };
  return <ReturnDetailClient request={detail} />;
}
