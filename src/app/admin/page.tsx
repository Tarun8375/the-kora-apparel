import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/server/auth/guards";
import { EmptyState, PageHeader, Statistic } from "@/components/admin/primitives";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const [products, orders, customers] = await prisma.$transaction([
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.order.count(),
    prisma.customer.count(),
  ]);
  return <section><PageHeader title="Overview" description="Current store activity" /><dl className="admin-metrics"><Statistic label="Published products" value={products} /><Statistic label="Orders" value={orders} /><Statistic label="Customers" value={customers} /></dl>{orders === 0 && <EmptyState>No orders yet.</EmptyState>}</section>;
}
