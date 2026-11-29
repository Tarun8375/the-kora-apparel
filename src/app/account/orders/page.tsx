import Link from "next/link";
import { requireUser } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";
export default async function OrdersPage() { const user = await requireUser(); const customer = await prisma.customer.findUnique({ where: { userId: user.id } }); const orders = customer ? await prisma.order.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" } }) : []; return <main className="shop-page"><p className="eyebrow">ACCOUNT</p><h1>Your orders</h1>{orders.length ? <ul>{orders.map(order => <li key={order.id}><Link href={`/account/orders/${order.id}` as never}>{order.number}</Link> — {order.status} — ₹{(order.totalPaise / 100).toFixed(2)}</li>)}</ul> : <p>You have no orders yet.</p>}</main>; }
