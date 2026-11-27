import { requireAdmin } from "@/server/auth/guards";
import { PageHeader } from "@/components/admin/primitives";
import { ColourLibrary } from "./colour-library";

export const dynamic = "force-dynamic";
export default async function ColoursPage() {
  await requireAdmin();
  return <section><PageHeader title="Colours" description="Manage reusable product colours." /><ColourLibrary /></section>;
}
