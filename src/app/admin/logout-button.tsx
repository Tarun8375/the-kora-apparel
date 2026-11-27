"use client";

import { signOut } from "next-auth/react";

export function AdminLogoutButton() {
  return <button className="admin-logout" onClick={() => void signOut({ callbackUrl: "/admin-auth" })}>Sign out</button>;
}
