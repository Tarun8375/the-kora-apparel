import { requireAdmin } from "@/server/auth/guards";
import { PageHeader } from "@/components/admin/primitives";
import { SizeLibrary } from "./size-library";

export const dynamic = "force-dynamic";
export default async function SizesPage() {
  await requireAdmin();
  return <section><PageHeader title="Sizes" description="Manage reusable product sizes." /><SizeLibrary /></section>;
}
