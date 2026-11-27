import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { AdminHeader } from "./header";
import { AdminSidebar } from "./sidebar";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let user;
  try { user = await requireAdmin(); } catch (error) { if (error instanceof AuthorizationError) redirect("/admin-auth"); throw error; }
  return <div className="admin-shell"><AdminSidebar /><main><AdminHeader name={user.name} email={user.email} />{children}</main></div>;
}
