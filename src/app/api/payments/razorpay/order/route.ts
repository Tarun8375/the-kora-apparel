import { z } from "zod";
import { AuthorizationError, requireUser } from "@/server/auth/guards";
import { getOrCreateCustomer, CheckoutError } from "@/server/commerce/checkout";
import { createRazorpayOrder } from "@/server/commerce/razorpay";
export const runtime = "nodejs";
export async function POST(request: Request) { try { const user = await requireUser(); const customer = await getOrCreateCustomer(user.id); const { orderId } = z.object({ orderId: z.string().cuid() }).parse(await request.json()); return Response.json(await createRazorpayOrder(customer.id, orderId)); } catch (error) { return Response.json({ error: error instanceof CheckoutError ? error.message : error instanceof AuthorizationError ? "Authentication required" : "Payment could not be started." }, { status: error instanceof AuthorizationError ? 401 : 400 }); } }
