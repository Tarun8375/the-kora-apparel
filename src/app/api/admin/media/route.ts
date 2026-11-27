import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { randomUUID } from "node:crypto";
import { uploadImage } from "@/server/media/cloudinary";
import { MAX_IMAGE_BYTES, validateImage } from "@/server/media/validate-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const querySchema = z.object({ page: z.coerce.number().int().min(1).max(10000).default(1), search: z.string().trim().max(100).default("") });

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const parsed = querySchema.safeParse({ page: url.searchParams.get("page") ?? undefined, search: url.searchParams.get("search") ?? undefined });
    if (!parsed.success) return NextResponse.json({ error: "Invalid query" }, { status: 400, headers: { "Cache-Control": "no-store" } });
    const { page, search } = parsed.data;
    const where = { status: "READY", ...(search ? { OR: [{ altText: { contains: search, mode: "insensitive" as const } }, { publicId: { contains: search, mode: "insensitive" as const } }] } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.media.findMany({ where, select: { id: true, publicId: true, url: true, kind: true, width: true, height: true, altText: true, createdAt: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 24, take: 24 }),
      prisma.media.count({ where }),
    ]);
    return NextResponse.json({ items, total, page }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ error: "Media unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const appUrl = process.env.NEXTAUTH_URL;
    if (!appUrl || request.headers.get("origin") !== new URL(appUrl).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const declaredLength = Number(request.headers.get("content-length"));
    if (declaredLength > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Image too large" }, { status: 413 });
    if (!request.body) return NextResponse.json({ error: "Image required" }, { status: 400 });
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_IMAGE_BYTES) { await reader.cancel(); return NextResponse.json({ error: "Image too large" }, { status: 413 }); }
      chunks.push(value);
    }
    const bytes = Buffer.concat(chunks);
    let image: Awaited<ReturnType<typeof validateImage>>;
    try { image = await validateImage(bytes); } catch { return NextResponse.json({ error: "Invalid image" }, { status: 400 }); }
    let decodedAlt: string;
    try { decodedAlt = decodeURIComponent(request.headers.get("x-image-alt") ?? ""); } catch { return NextResponse.json({ error: "Invalid alt text" }, { status: 400 }); }
    const altText = z.string().trim().max(500).safeParse(decodedAlt);
    if (!altText.success) return NextResponse.json({ error: "Invalid alt text" }, { status: 400 });
    const publicId = `kora/media/${randomUUID()}`;
    // Persist the intended provider identifier before upload to retain ambiguous outcomes for reconciliation.
    const intent = await prisma.media.create({ data: { provider: "cloudinary", publicId, url: "", kind: "IMAGE", status: "PENDING", altText: altText.data || null, width: image.width, height: image.height, format: image.format, bytes: image.bytes } });
    try {
      const result = await uploadImage(bytes, publicId);
      if (result.public_id !== publicId || !result.secure_url.startsWith("https://")) throw new Error("Invalid provider response");
      const saved = await prisma.media.update({ where: { id: intent.id }, data: { url: result.secure_url, status: "READY", width: result.width, height: result.height, format: result.format, bytes: result.bytes } });
      return NextResponse.json({ id: saved.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
    } catch {
      // Do not delete or retry an ambiguous upload; a worker must reconcile this intent.
      return NextResponse.json({ error: "Upload could not be confirmed; reconciliation is required" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ error: "Media unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
