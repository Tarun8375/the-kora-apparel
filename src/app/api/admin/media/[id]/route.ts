import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";

export const runtime = "nodejs";
const bodySchema = z.object({ altText: z.string().trim().max(500) }).strict();
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const appUrl = process.env.NEXTAUTH_URL;
    if (!appUrl || request.headers.get("origin") !== new URL(appUrl).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return NextResponse.json({ error: "Invalid content type" }, { status: 415 });
    const raw = await request.text();
    if (raw.length > 2048) return NextResponse.json({ error: "Request too large" }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid alt text" }, { status: 400 });
    const { id } = await context.params;
    const updated = await prisma.media.updateMany({ where: { id, status: "READY" }, data: { altText: parsed.data.altText || null } });
    if (!updated.count) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Media unavailable" }, { status: 503 });
  }
}
