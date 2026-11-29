import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";

export const runtime = "nodejs";
const schema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(20000),
  regularPricePaise: z.number().int().min(1).max(100000000),
  salePricePaise: z.number().int().min(1).max(100000000).nullable(),
  fabric: z.string().trim().max(200),
  fit: z.string().trim().max(200),
  care: z.string().trim().max(5000),
  gsm: z.number().int().min(1).max(10000).nullable(),
}).strict().refine(value => value.salePricePaise === null || value.salePricePaise < value.regularPricePaise, { message: "Sale price must be below regular price." });

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const params = new URL(request.url).searchParams;
    const search = z.string().trim().max(100).parse(params.get("search") ?? "");
    const page = z.coerce.number().int().min(1).max(10000).parse(params.get("page") ?? "1");
    const where = { title: { contains: search, mode: "insensitive" as const } };
    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({ where, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (page - 1) * 24, take: 24, select: { id: true, title: true, slug: true, status: true, regularPricePaise: true } }),
      prisma.product.count({ where }),
    ]);
    return Response.json({ items, total, page }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof z.ZodError) return Response.json({ error: "Invalid query" }, { status: 400 });
    return Response.json({ error: "Unable to load products" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin();
    if (!process.env.NEXTAUTH_URL || request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return Response.json({ error: "Invalid content type" }, { status: 415 });
    const raw = await request.text();
    if (raw.length > 32000) return Response.json({ error: "Request too large" }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
    const parsed = schema.safeParse(body);
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid product" }, { status: 400 });
    const value = parsed.data;
    const product = await prisma.$transaction(async tx => {
      const created = await tx.product.create({ data: { ...value, description: value.description || null, fabric: value.fabric || null, fit: value.fit || null, care: value.care || null, status: "DRAFT" } });
      await tx.adminAuditLog.create({ data: { actorId: user.id, action: "PRODUCT_CREATED", target: created.id } });
      return created;
    });
    return Response.json({ id: product.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "This product slug already exists." }, { status: 409 });
    return Response.json({ error: "Unable to save product." }, { status: 503 });
  }
}
