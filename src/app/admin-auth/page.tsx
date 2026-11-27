import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { AdminAuthPanel } from "./panel";

export const dynamic = "force-dynamic";
export default async function AdminAuthPage() {
  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.role === "ADMIN";
  return <main className="admin-auth"><div className="admin-auth-panel"><p className="admin-kicker">KORA APPAREL / ADMIN</p><h1>Administrator access</h1><AdminAuthPanel signedIn={Boolean(session?.user)} isAdmin={isAdmin} googleAvailable={Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)} /></div></main>;
}
