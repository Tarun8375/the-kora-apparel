import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export class AuthorizationError extends Error { constructor(message = "Unauthorized") { super(message); this.name = "AuthorizationError"; } }

export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new AuthorizationError();
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new AuthorizationError("Administrator access required");
  return user;
}
