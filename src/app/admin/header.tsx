"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminLogoutButton } from "./logout-button";

export function AdminHeader({ name, email }: { name: string | null | undefined; email: string | null | undefined }) {
  const pathname = usePathname();
  const label = pathname === "/admin/media" ? "Media library" : pathname === "/admin/colours" ? "Colours" : pathname === "/admin/sizes" ? "Sizes" : pathname === "/admin/products" ? "Products" : "Overview";
  return <header className="admin-header">
    <div aria-label="Breadcrumb"><Link href="/admin">Admin</Link><span aria-hidden="true"> / </span><span aria-current="page">{label}</span></div>
    <details className="admin-profile"><summary>{name || email || "Administrator"}</summary>
      <div className="admin-profile-panel"><strong>{name || "Administrator"}</strong>{email && <span>{email}</span>}<span>Administrator</span><span>MFA verified for this session</span><AdminLogoutButton /></div>
    </details>
  </header>;
}
