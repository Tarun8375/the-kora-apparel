import { timingSafeEqual } from "node:crypto";
import { processMediaJob } from "@/server/media/worker";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const secret = process.env.INTERNAL_WORKER_SECRET;
  const provided = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret ?? ""}`;
  if (!secret || Buffer.byteLength(provided) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) return new Response(null, { status: 401 });
  return Response.json({ processed: await processMediaJob() }, { headers: { "Cache-Control": "no-store" } });
}
