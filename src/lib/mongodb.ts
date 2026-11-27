import "server-only";
import mongoose from "mongoose";
import { env } from "@/lib/env";
import { configureMongoDns } from "@/lib/mongo-dns.cjs";

const globalForMongo = globalThis as unknown as { mongoPromise?: Promise<typeof mongoose> };
export function connectMongo() {
  if (!globalForMongo.mongoPromise) {
    configureMongoDns();
    globalForMongo.mongoPromise = mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5_000 }).catch((error: unknown) => {
      globalForMongo.mongoPromise = undefined;
      throw error;
    });
  }
  return globalForMongo.mongoPromise;
}
