import { requireAdmin } from "@/server/auth/guards";
import { ProductEditor } from "../product-editor";
export const dynamic = "force-dynamic";
export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) { await requireAdmin(); return <ProductEditor productId={(await params).id} />; }
