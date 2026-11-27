import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
// During development hot reload, a singleton created before a Prisma schema
// change may still lack newly generated delegates. Replace that stale client.
const cachedClient = globalForPrisma.prisma;
export const prisma = cachedClient && typeof cachedClient.mediaReference !== "undefined"
  ? cachedClient
  : new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
