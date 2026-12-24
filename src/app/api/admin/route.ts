import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products, vendors } from "@/db/schema";
import { getCurrentUser, jsonError } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/format";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return jsonError("Admin access required", 403);

  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    vendorId?: number;
    productId?: number;
    orderId?: number;
    status?: string;
    isActive?: boolean;
  };
  const action = body.action ?? "";

  if (action === "vendor-status") {
    const status = String(body.status ?? "");
    if (!["approved", "pending", "suspended"].includes(status)) return jsonError("Unknown vendor status");
    await db.update(vendors).set({ status }).where(eq(vendors.id, Number(body.vendorId)));
    return Response.json({ ok: true });
  }

  if (action === "product-active") {
    await db
      .update(products)
      .set({ isActive: Boolean(body.isActive) })
      .where(eq(products.id, Number(body.productId)));
    return Response.json({ ok: true });
  }

  if (action === "product-delete") {
    await db.delete(products).where(eq(products.id, Number(body.productId)));
    return Response.json({ ok: true });
  }

  if (action === "order-status") {
    const status = String(body.status ?? "");
    if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return jsonError("Unknown order status");
    const orderId = Number(body.orderId);
    await db.update(orders).set({ status }).where(eq(orders.id, orderId));
    await db.update(orderItems).set({ status }).where(eq(orderItems.orderId, orderId));
    return Response.json({ ok: true });
  }

  return jsonError("Unknown action");
}
