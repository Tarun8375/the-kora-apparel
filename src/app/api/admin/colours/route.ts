import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { globalColorSchema, normalizeColorName } from "@/server/validators/catalog";

export const runtime = "nodejs";
const updateSchema = globalColorSchema.extend({ id: z.string().cuid(), status: z.enum(["ACTIVE", "ARCHIVED"]) }).strict();

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const search = z.string().trim().max(100).parse(new URL(request.url).searchParams.get("search") ?? "");
    const items = await prisma.globalColor.findMany({ where: { name: { contains: search, mode: "insensitive" } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, hex: true, status: true, _count: { select: { productColors: true } } } });
    return Response.json({ items }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof z.ZodError) return Response.json({ error: "Invalid search" }, { status: 400 });
    return Response.json({ error: "Unable to load colours" }, { status: 503 });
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
    const parsed = editing ? updateSchema.safeParse(body) : globalColorSchema.strict().safeParse(body);
    if (!parsed.success) return Response.json({ error: "Enter a name and a valid six-digit HEX value." }, { status: 400 });
    const data = { name: parsed.data.name.replace(/\s+/g, " "), normalizedName: normalizeColorName(parsed.data.name), hex: parsed.data.hex.toUpperCase() };
    const result = await prisma.$transaction(async tx => {
      const update = editing ? updateSchema.parse(body) : null;
      const colour = update
        ? await tx.globalColor.update({ where: { id: update.id }, data: { ...data, status: update.status } })
        : await tx.globalColor.create({ data });
      await tx.adminAuditLog.create({ data: { actorId: user.id, action: editing ? "COLOR_UPDATED" : "COLOR_CREATED", target: colour.id } });
      return colour;
    });
    return Response.json({ item: result }, { status: editing ? 200 : 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "A colour with this name already exists." }, { status: 409 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return Response.json({ error: "Colour not found." }, { status: 404 });
    return Response.json({ error: "Unable to save colour." }, { status: 503 });
  }
}
export async function POST(request: Request) { return write(request, false); }
export async function PATCH(request: Request) { return write(request, true); }
