import { requireAdmin } from "@/server/auth/guards"; import { FooterEditor } from "@/components/admin/footer-editor"; export default async function Page(){await requireAdmin();return <FooterEditor/>}
