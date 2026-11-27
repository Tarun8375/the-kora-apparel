import { requireAdmin } from "@/server/auth/guards";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return <div className="admin-shell"><aside><strong>KORA / ADMIN</strong><nav aria-label="Admin"><span>Overview</span><span>Products</span><span>Orders</span><span>Inventory</span></nav></aside><main>{children}</main></div>;
}
