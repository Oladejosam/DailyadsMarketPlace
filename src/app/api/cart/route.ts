import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { ensureCart, getCart, getCartLines, readCartId, summarise } from "@/lib/cart";
import { jsonError } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const cart = await getCart();
  return Response.json({ ok: true, ...cart });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { productId?: number; quantity?: number };
  const productId = Number(body.productId);
  const quantity = Math.max(1, Math.min(20, Number(body.quantity) || 1));
  if (!productId) return jsonError("A product is required");

  const productRows = await db
    .select({ id: products.id, stock: products.stock, isActive: products.isActive })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);
  const product = productRows[0];
  if (!product || !product.isActive) return jsonError("This product is no longer available", 404);
  if (product.stock < 1) return jsonError("This product is out of stock", 409);

  const cartId = await ensureCart();
  const existing = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
    .limit(1);

  const nextQuantity = Math.min(product.stock, (existing[0]?.quantity ?? 0) + quantity);

  if (existing[0]) {
    await db.update(cartItems).set({ quantity: nextQuantity }).where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({ cartId, productId, quantity: nextQuantity });
  }

  const lines = await getCartLines(cartId);
  const summary = summarise(lines);
  return Response.json({ ok: true, count: summary.count, subtotal: summary.subtotal });
}

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { itemId?: number; quantity?: number };
  const itemId = Number(body.itemId);
  const quantity = Number(body.quantity);
  if (!itemId) return jsonError("Cart item is required");

  const cartId = await readCartId();
  if (!cartId) return jsonError("Your cart is empty", 404);

  const rows = await db
    .select({ item: cartItems, stock: products.stock })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)))
    .limit(1);
  const row = rows[0];
  if (!row) return jsonError("Cart item not found", 404);

  if (!Number.isFinite(quantity) || quantity < 1) {
    await db.delete(cartItems).where(eq(cartItems.id, itemId));
  } else {
    await db
      .update(cartItems)
      .set({ quantity: Math.min(quantity, Math.max(1, row.stock)) })
      .where(eq(cartItems.id, itemId));
  }

  const lines = await getCartLines(cartId);
  const summary = summarise(lines);
  return Response.json({
    ok: true,
    count: summary.count,
    subtotal: summary.subtotal,
    shippingFee: summary.shippingFee,
    total: summary.total,
  });
}

export async function DELETE(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { itemId?: number; clear?: boolean };
  const cartId = await readCartId();
  if (!cartId) return Response.json({ ok: true, count: 0, subtotal: 0 });

  if (body.clear) {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
  } else {
    const itemId = Number(body.itemId);
    if (!itemId) return jsonError("Cart item is required");
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  }

  const lines = await getCartLines(cartId);
  const summary = summarise(lines);
  return Response.json({ ok: true, count: summary.count, subtotal: summary.subtotal });
}
