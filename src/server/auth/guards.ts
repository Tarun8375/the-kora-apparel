import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sessionHash } from "@/server/auth/mfa";

export class AuthorizationError extends Error { constructor(message = "Unauthorized") { super(message); this.name = "AuthorizationError"; } }

export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new AuthorizationError();
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new AuthorizationError("Administrator access required");
  if (!user.mfaSessionId) throw new AuthorizationError("Administrator MFA verification is required");
  const grant = await prisma.adminMfaGrant.findFirst({ where: { sessionHash: sessionHash(user.mfaSessionId), expiresAt: { gt: new Date() }, mfa: { userId: user.id, enabledAt: { not: null } } }, select: { id: true } });
  if (!grant) throw new AuthorizationError("Administrator MFA verification is required");
  return user;
}
