import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthorizationError, requireUser } from "@/server/auth/guards";
import { beginEnrollment, verifyMfa } from "@/server/auth/mfa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const bodySchema = z.discriminatedUnion("action", [z.object({ action: z.literal("enroll") }).strict(), z.object({ action: z.literal("verify"), code: z.string().min(6).max(32) }).strict()]);

async function adminIdentity() {
  const user = await requireUser();
  if (user.role !== "ADMIN" || !user.mfaSessionId) throw new AuthorizationError();
  return { id: user.id, sessionId: user.mfaSessionId, email: user.email ?? "admin" };
}

export async function GET() {
  try {
    const user = await adminIdentity();
    const mfa = await prisma.adminMfa.findUnique({ where: { userId: user.id }, select: { enabledAt: true } });
    return NextResponse.json({ enrolled: Boolean(mfa?.enabledAt) }, { headers });
  } catch (error) { return NextResponse.json({ error: "Unauthorized" }, { status: error instanceof AuthorizationError ? 403 : 503, headers }); }
}

export async function POST(request: Request) {
  try {
    const user = await adminIdentity();
    const origin = process.env.NEXTAUTH_URL;
    if (!origin || request.headers.get("origin") !== new URL(origin).origin) return NextResponse.json({ error: "Invalid origin" }, { status: 403, headers });
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return NextResponse.json({ error: "Invalid request" }, { status: 415, headers });
    const body = bodySchema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Invalid request" }, { status: 400, headers });
    if (body.data.action === "enroll") {
      const enrollment = await beginEnrollment(user.id, user.sessionId, user.email);
      return NextResponse.json({ secret: enrollment.secret, qr: await QRCode.toDataURL(enrollment.uri, { errorCorrectionLevel: "M", margin: 2 }) }, { headers });
    }
    const result = await verifyMfa(user.id, user.sessionId, body.data.code.trim().toLowerCase());
    if (!result) return NextResponse.json({ error: "Invalid or previously used code" }, { status: 400, headers });
    return NextResponse.json({ ok: true, recoveryCodes: result.recoveryCodes }, { headers });
  } catch (error) {
    if (error instanceof AuthorizationError) return NextResponse.json({ error: "Unauthorized" }, { status: 403, headers });
    if (error instanceof Error && error.message === "RATE_LIMITED") return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429, headers });
    return NextResponse.json({ error: "MFA unavailable. Check configuration or contact the owner." }, { status: 503, headers });
  }
}
