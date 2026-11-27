import { requireAdmin } from "@/server/auth/guards";
import { MediaLibrary } from "./media-library";
import { PageHeader } from "@/components/admin/primitives";

export const dynamic = "force-dynamic";
export default async function MediaPage() {
  await requireAdmin();
  return <section><PageHeader title="Media library" description="Upload and browse store images." /><MediaLibrary /></section>;
}
