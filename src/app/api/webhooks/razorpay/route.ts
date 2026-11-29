import { CheckoutError } from "@/server/commerce/checkout";
import { processRazorpayWebhook } from "@/server/commerce/razorpay";
export const runtime = "nodejs";
export async function POST(request: Request) { try { return Response.json(await processRazorpayWebhook(await request.text(), request.headers.get("x-razorpay-signature"))); } catch (error) { return Response.json({ error: error instanceof CheckoutError ? error.message : "Webhook rejected." }, { status: 400 }); } }
