import { z } from "zod";
import { AuthorizationError, requireAdmin } from "@/server/auth/guards";
import { retryFailedMediaJob } from "@/server/media/worker";

export const runtime = "nodejs";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const appUrl = process.env.NEXTAUTH_URL;
    if (!appUrl || request.headers.get("origin") !== new URL(appUrl).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    const id = z.string().cuid().safeParse((await context.params).id);
    if (!id.success) return Response.json({ error: "Invalid job" }, { status: 400 });
    const result = await retryFailedMediaJob(id.data);
    return Response.json({ retried: result.count === 1 }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Unable to retry job" }, { status: 503 });
  }
}
