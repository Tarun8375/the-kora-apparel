import { timingSafeEqual } from "node:crypto";
import { processEmailJob } from "@/server/email/queue";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const secret = process.env.INTERNAL_WORKER_SECRET;
  const provided = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret ?? ""}`;
  if (!secret || Buffer.byteLength(provided) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) return new Response(null, { status: 401 });
  const processed = await processEmailJob();
  return Response.json({ processed }, { headers: { "Cache-Control": "no-store" } });
}
