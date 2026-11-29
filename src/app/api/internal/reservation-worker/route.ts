import { timingSafeEqual } from "node:crypto";
import { releaseExpiredReservations } from "@/server/commerce/checkout";
export const runtime = "nodejs";
export async function POST(request: Request) { const secret = process.env.INTERNAL_WORKER_SECRET, provided = request.headers.get("authorization") ?? "", expected = `Bearer ${secret ?? ""}`; if (!secret || Buffer.byteLength(provided) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) return new Response(null, { status: 401 }); try { return Response.json({ released: await releaseExpiredReservations() }, { headers: { "Cache-Control": "no-store" } }); } catch { return Response.json({ error: "Reservation cleanup failed; retry safely." }, { status: 503 }); } }
