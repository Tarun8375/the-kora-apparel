import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";

export const runtime = "nodejs";
const kindSchema = z.enum(["categories", "collections", "attributes"]);
const bodySchema = z.object({ kind: kindSchema, name: z.string().trim().min(1).max(80), slug: z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional() }).strict();

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const params=new URL(request.url).searchParams, scope=kindSchema.optional().parse(params.get("kind") ?? undefined), search=z.string().trim().max(100).parse(params.get("search")??""); const active=params.get("active")==="true";
    const where={ name:{contains:search,mode:"insensitive" as const}, ...(active?{status:"ACTIVE" as const}:{}) };
    const [categories, collections, attributes, colours, sizes] = await Promise.all([
      (!scope||scope==="categories") ? prisma.category.findMany({ where, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }) : [],
      (!scope||scope==="collections") ? prisma.collection.findMany({ where, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }) : [],
      (!scope||scope==="attributes") ? prisma.productAttribute.findMany({ where, orderBy: { name: "asc" } }) : [],
      prisma.globalColor.findMany({ where: { status: "ACTIVE" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      prisma.globalSize.findMany({ where: { status: "ACTIVE" }, orderBy: [{ sortOrder: "asc" }, { label: "asc" }] }),
    ]);
    return Response.json({ categories, collections, attributes, colours, sizes }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) { return Response.json({ error: error instanceof AuthorizationError ? "Forbidden" : "Unable to load catalog dependencies" }, { status: error instanceof AuthorizationError ? 403 : 503 }); }
}

export async function PATCH(request: Request) { try { const user=await requireAdmin(); if(!process.env.NEXTAUTH_URL||request.headers.get("origin")!==new URL(process.env.NEXTAUTH_URL).origin)return Response.json({error:"Invalid origin"},{status:403}); const input=z.object({id:z.string().cuid(),kind:kindSchema,name:z.string().trim().min(1).max(80),slug:z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),sortOrder:z.number().int().min(0).max(1000000).optional(),status:z.enum(["ACTIVE","ARCHIVED"])}).parse(await request.json()); const data={name:input.name,status:input.status,...(input.kind==="attributes"?{}:{slug:input.slug??input.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""),sortOrder:input.sortOrder??0})}; const item=await prisma.$transaction(async tx=>{const result=input.kind==="categories"?await tx.category.update({where:{id:input.id},data}):input.kind==="collections"?await tx.collection.update({where:{id:input.id},data}):await tx.productAttribute.update({where:{id:input.id},data:{name:input.name,status:input.status}}); await tx.adminAuditLog.create({data:{actorId:user.id,action:"CATALOG_ITEM_UPDATED",target:result.id}});return result}); return Response.json(item); }catch(error){if(error instanceof AuthorizationError)return Response.json({error:"Forbidden"},{status:403}); if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")return Response.json({error:"Name or slug already exists"},{status:409}); return Response.json({error:"Unable to update catalog item"},{status:400});}}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin();
    if (!process.env.NEXTAUTH_URL || request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Invalid catalog item" }, { status: 400 });
    const { kind, name, slug } = parsed.data;
    const data = kind === "attributes" ? { name } : { name, slug: slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") };
    const item = await prisma.$transaction(async tx => {
      const created = kind === "categories" ? await tx.category.create({ data: data as { name: string; slug: string } }) : kind === "collections" ? await tx.collection.create({ data: data as { name: string; slug: string } }) : await tx.productAttribute.create({ data: { name } });
      await tx.adminAuditLog.create({ data: { actorId: user.id, action: `CATALOG_${kind.toUpperCase()}_CREATED`, target: created.id } });
      return created;
    });
    return Response.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return Response.json({ error: "Name or slug already exists" }, { status: 409 });
    return Response.json({ error: "Unable to create catalog item" }, { status: 503 });
  }
}
