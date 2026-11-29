import { z } from "zod";
import { AuthorizationError, requireUser } from "@/server/auth/guards";
import { CheckoutError, checkoutPreview, createOrder, getOrCreateCustomer } from "@/server/commerce/checkout";
export const runtime = "nodejs";
const previewInput = z.object({ addressId: z.string().cuid().optional(), couponCode: z.string().trim().max(64).optional() });
const createInput = previewInput.extend({ addressId: z.string().cuid(), idempotencyKey: z.string().uuid() });
function failure(error: unknown) { return Response.json({ error: error instanceof CheckoutError ? error.message : error instanceof AuthorizationError ? "Authentication required" : "Unable to prepare checkout." }, { status: error instanceof AuthorizationError ? 401 : error instanceof CheckoutError ? 409 : 400 }); }
export async function GET(request: Request) { try { const user = await requireUser(); const customer = await getOrCreateCustomer(user.id); const query = Object.fromEntries(new URL(request.url).searchParams); return Response.json(await checkoutPreview(customer.id, previewInput.parse(query).addressId, previewInput.parse(query).couponCode), { headers: { "Cache-Control": "no-store" } }); } catch (error) { return failure(error); } }
export async function POST(request: Request) { try { const user = await requireUser(); const input = createInput.parse(await request.json()); const customer = await getOrCreateCustomer(user.id); return Response.json(await createOrder(customer.id, input.addressId, input.idempotencyKey, input.couponCode), { status: 201 }); } catch (error) { return failure(error); } }
