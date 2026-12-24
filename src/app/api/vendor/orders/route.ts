import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems } from "@/db/schema";
import { getCurrentVendor, jsonError } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/format";

export async function PATCH(request: Request) {
  const session = await getCurrentVendor();
  if (!session?.vendor) return jsonError("Not authorised", 403);

  const body = (await request.json().catch(() => ({}))) as { orderItemId?: number; status?: string };
  const orderItemId = Number(body.orderItemId);
  const status = String(body.status ?? "");
  if (!orderItemId) return jsonError("Order item is required");
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return jsonError("Unknown order status");

  const updated = await db
    .update(orderItems)
    .set({ status })
    .where(and(eq(orderItems.id, orderItemId), eq(orderItems.vendorId, session.vendor.id)))
    .returning({ id: orderItems.id });

  if (updated.length === 0) return jsonError("Order item not found", 404);
  return Response.json({ ok: true });
}
