import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { randomUUID, createHmac } from "node:crypto";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  secret: env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [
    // Password sign-in is intentionally disabled until rate limiting, verification and reset are implemented.
    ...(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET ? [GoogleProvider({ clientId: env.AUTH_GOOGLE_ID, clientSecret: env.AUTH_GOOGLE_SECRET, allowDangerousEmailAccountLinking: false })] : []),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.mfaSessionId = randomUUID();
      return token;
    },
    async signIn({ user, account, profile }) {
      // OAuth may create accounts only through this controlled callback; no provider can choose a role.
      if (account?.provider === "google" && (!user.email || !profile || !("email_verified" in profile) || profile.email_verified !== true)) return false;
      return true;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        const user = await prisma.user.findUnique({ where: { id: token.sub }, select: { id: true, role: true } });
        if (!user) return { ...session, user: undefined };
        session.user.id = user.id;
        session.user.role = user.role;
        if (typeof token.mfaSessionId === "string") session.user.mfaSessionId = token.mfaSessionId;
      }
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && typeof message.token?.mfaSessionId === "string") {
        const hash = createHmac("sha256", env.AUTH_SECRET).update(message.token.mfaSessionId).digest("hex");
        await prisma.adminMfaGrant.deleteMany({ where: { sessionHash: hash } });
      }
    },
  },
};

export default NextAuth(authOptions);
