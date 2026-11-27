import mongoose from "mongoose";
import { env } from "@/lib/env";

const globalForMongo = globalThis as unknown as { mongoPromise?: Promise<typeof mongoose> };
export function connectMongo() {
  if (!globalForMongo.mongoPromise) globalForMongo.mongoPromise = mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5_000 });
  return globalForMongo.mongoPromise;
}
