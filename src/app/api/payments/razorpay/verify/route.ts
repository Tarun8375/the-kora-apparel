import { z } from "zod";
import { AuthorizationError, requireUser } from "@/server/auth/guards";
import { getOrCreateCustomer, CheckoutError } from "@/server/commerce/checkout";
import { verifyBrowserPayment } from "@/server/commerce/razorpay";
export const runtime = "nodejs";
const input = z.object({ orderId: z.string().cuid(), razorpayOrderId: z.string().min(1).max(100), razorpayPaymentId: z.string().min(1).max(100), razorpaySignature: z.string().regex(/^[a-f0-9]{64}$/) });
export async function POST(request: Request) { try { const user = await requireUser(); const customer = await getOrCreateCustomer(user.id); return Response.json(await verifyBrowserPayment(customer.id, input.parse(await request.json()))); } catch (error) { return Response.json({ error: error instanceof CheckoutError ? error.message : error instanceof AuthorizationError ? "Authentication required" : "Payment verification failed." }, { status: error instanceof AuthorizationError ? 401 : 400 }); } }
