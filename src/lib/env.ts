import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(), DIRECT_URL: z.string().url(), MONGODB_URI: z.string().url(),
    AUTH_SECRET: z.string().min(32), AUTH_TRUST_HOST: z.coerce.boolean().default(false),
    AUTH_GOOGLE_ID: z.string().optional(), AUTH_GOOGLE_SECRET: z.string().optional(),
    ADMIN_BOOTSTRAP_EMAIL: z.string().email().optional(), ADMIN_MFA_ENCRYPTION_KEY: z.string().min(32),
    INTERNAL_WORKER_SECRET: z.string().min(32), RATE_LIMIT_REDIS_URL: z.string().url().optional(),
  },
  client: { NEXT_PUBLIC_APP_URL: z.string().url(), NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional(), NEXT_PUBLIC_META_PIXEL_ID: z.string().optional() },
  runtimeEnv: { DATABASE_URL: process.env.DATABASE_URL, DIRECT_URL: process.env.DIRECT_URL, MONGODB_URI: process.env.MONGODB_URI, AUTH_SECRET: process.env.AUTH_SECRET, AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST, AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET, ADMIN_BOOTSTRAP_EMAIL: process.env.ADMIN_BOOTSTRAP_EMAIL, ADMIN_MFA_ENCRYPTION_KEY: process.env.ADMIN_MFA_ENCRYPTION_KEY, INTERNAL_WORKER_SECRET: process.env.INTERNAL_WORKER_SECRET, RATE_LIMIT_REDIS_URL: process.env.RATE_LIMIT_REDIS_URL, NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, NEXT_PUBLIC_META_PIXEL_ID: process.env.NEXT_PUBLIC_META_PIXEL_ID },
  emptyStringAsUndefined: true, skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
