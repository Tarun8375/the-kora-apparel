import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { normalizeColorName } from "@/server/validators/catalog";

export const runtime = "nodejs";
const sizeSchema = z.object({ label: z.string().trim().min(1).max(48), sortOrder: z.number().int().min(0).max(1000000) }).strict();
const updateSchema = sizeSchema.extend({ id: z.string().cuid(), status: z.enum(["ACTIVE", "ARCHIVED"]) }).strict();

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const search = z.string().trim().max(100).parse(new URL(request.url).searchParams.get("search") ?? "");
    const items = await prisma.globalSize.findMany({ where: { label: { contains: search, mode: "insensitive" } }, orderBy: [{ sortOrder: "asc" }, { label: "asc" }], select: { id: true, label: true, sortOrder: true, status: true, _count: { select: { variants: true } } } });
    return Response.json({ items }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof z.ZodError) return Response.json({ error: "Invalid search" }, { status: 400 });
    return Response.json({ error: "Unable to load sizes" }, { status: 503 });
  }
}

async function write(request: Request, editing: boolean) {
  try {
    const user = await requireAdmin();
    if (!process.env.NEXTAUTH_URL || request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return Response.json({ error: "Invalid content type" }, { status: 415 });
    const raw = await request.text();
    if (raw.length > 4096) return Response.json({ error: "Request too large" }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
    const parsed = editing ? updateSchema.safeParse(body) : sizeSchema.safeParse(body);
    if (!parsed.success) return Response.json({ error: "Enter a size name and a valid display order." }, { status: 400 });
    const data = { label: parsed.data.label.replace(/\s+/g, " "), normalizedLabel: normalizeColorName(parsed.data.label), sortOrder: parsed.data.sortOrder };
    const size = await prisma.$transaction(async tx => {
      const update = editing ? updateSchema.parse(body) : null;
      const result = update ? await tx.globalSize.update({ where: { id: update.id }, data: { ...data, status: update.status } }) : await tx.globalSize.create({ data });
      await tx.adminAuditLog.create({ data: { actorId: user.id, action: editing ? "SIZE_UPDATED" : "SIZE_CREATED", target: result.id } });
      return result;
    });
    return Response.json({ item: size }, { status: editing ? 200 : 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "A size with this name already exists." }, { status: 409 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return Response.json({ error: "Size not found." }, { status: 404 });
    return Response.json({ error: "Unable to save size." }, { status: 503 });
  }
}
export async function POST(request: Request) { return write(request, false); }
export async function PATCH(request: Request) { return write(request, true); }
