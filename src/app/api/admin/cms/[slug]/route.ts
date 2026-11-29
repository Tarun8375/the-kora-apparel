import { Types } from "mongoose";
import { z } from "zod";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { cmsPage } from "@/server/cms/home";
import { queueCmsPage } from "@/server/media/registry";

export const runtime = "nodejs";
const allowed = new Set(["navigation", "footer", "about-us", "contact-us", "shipping-policy", "return-exchange-policy", "privacy-policy", "terms-and-conditions"]);
const validSlug = (slug: string) => allowed.has(slug) || /^campaign--[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
const input = z.object({ status: z.enum(["DRAFT", "PUBLISHED"]), blocks: z.array(z.unknown()).max(50) });

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try { await requireAdmin(); const { slug } = await params; if (!validSlug(slug)) return Response.json({ error: "Unknown CMS document" }, { status: 404 }); return Response.json(await cmsPage(slug)); }
  catch (error) { return Response.json({ error: "Forbidden" }, { status: error instanceof AuthorizationError ? 403 : 400 }); }
}
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin();
    if (!process.env.NEXTAUTH_URL || request.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    const { slug } = await params; if (!validSlug(slug)) return Response.json({ error: "Unknown CMS document" }, { status: 404 });
    const document = await cmsPage(slug), value = input.parse(await request.json());
    const id = document ? String(document._id.toHexString()) : new Types.ObjectId().toHexString();
    return Response.json(await queueCmsPage(id, document?.revision ?? 0, { slug, ...value }), { status: 202 });
  } catch (error) { return Response.json({ error: error instanceof AuthorizationError ? "Forbidden" : "Unable to stage content" }, { status: error instanceof AuthorizationError ? 403 : 400 }); }
}
