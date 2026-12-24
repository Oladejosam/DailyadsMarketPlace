import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import { getCurrentUser, jsonError } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, getCartLines, readCartId } from "@/lib/cart";

const PAYMENT_METHODS = ["pay_on_delivery", "card", "transfer"];

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, string | undefined>;
  const cartId = await readCartId();
  const lines = await getCartLines(cartId);
  if (!cartId || lines.length === 0) return jsonError("Your cart is empty", 400);

  const customerName = (body.customerName ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const phone = (body.phone ?? "").trim();
  const address = (body.address ?? "").trim();
  const city = (body.city ?? "").trim();
  const state = (body.state ?? "").trim();
  const paymentMethod = PAYMENT_METHODS.includes(body.paymentMethod ?? "")
    ? (body.paymentMethod as string)
    : "pay_on_delivery";

  if (customerName.length < 2) return jsonError("Please enter the recipient's full name");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return jsonError("Enter a valid email address");
  if (phone.replace(/\D/g, "").length < 10) return jsonError("Enter a valid phone number");
  if (address.length < 6) return jsonError("Enter a delivery address");
  if (!city) return jsonError("Enter your city");
  if (!state) return jsonError("Select your state");

  for (const line of lines) {
    if (line.stock < line.quantity) {
      return jsonError(`Only ${line.stock} left of ${line.name}. Please update your cart.`, 409);
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const user = await getCurrentUser();
  const orderNumber = `DAM-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;

  const created = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        orderNumber,
        userId: user?.id ?? null,
        customerName,
        email,
        phone,
        address,
        city,
        state,
        notes: (body.notes ?? "").trim().slice(0, 500) || null,
        paymentMethod,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        status: "pending",
      })
      .returning();

    await tx.insert(orderItems).values(
      lines.map((line) => ({
        orderId: order.id,
        productId: line.productId,
        vendorId: line.vendorId,
        vendorName: line.vendorName,
        name: line.name,
        imageUrl: line.imageUrl,
        unitPrice: line.price,
        quantity: line.quantity,
        status: "pending",
      })),
    );

    for (const line of lines) {
      await tx
        .update(products)
        .set({
          stock: sql`greatest(${products.stock} - ${line.quantity}, 0)`,
          sold: sql`${products.sold} + ${line.quantity}`,
        })
        .where(eq(products.id, line.productId));
    }

    await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));
    return order;
  });

  return Response.json({ ok: true, orderNumber: created.orderNumber });
}
