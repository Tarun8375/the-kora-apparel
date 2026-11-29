import { requireAdmin } from "@/server/auth/guards";
import { PageHeader } from "@/components/admin/primitives";
import { ProductManager } from "./product-manager";

export const dynamic = "force-dynamic";
export default async function ProductsPage() {
  await requireAdmin();
  return <section><PageHeader title="Products" description="Manage your product catalog." /><ProductManager /></section>;
}
