import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { reorderMedia } from "@/server/media/order";

export const runtime = "nodejs";
const schema = z.object({ sourceId: z.string().cuid(), targetId: z.string().cuid() }).strict();

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const appUrl = process.env.NEXTAUTH_URL;
    if (!appUrl || request.headers.get("origin") !== new URL(appUrl).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return NextResponse.json({ error: "Invalid content type" }, { status: 415 });
    const declared = Number(request.headers.get("content-length"));
    if (declared > 2048) return NextResponse.json({ error: "Request too large" }, { status: 413 });
    let input: unknown;
    try { input = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
    const parsed = schema.safeParse(input);
    if (!parsed.success || parsed.data.sourceId === parsed.data.targetId) return NextResponse.json({ error: "Invalid order" }, { status: 400 });
    const { sourceId, targetId } = parsed.data;
    const result = await prisma.$transaction(tx => reorderMedia(tx, sourceId, targetId), { timeout: 30000 });
    if (result !== "ok") return NextResponse.json({ error: result === "not_found" ? "Media not found" : "Too many items to reorder" }, { status: result === "not_found" ? 404 : 409 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Could not reorder media" }, { status: 503 });
  }
}
