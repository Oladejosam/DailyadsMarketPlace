import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, carts, products, vendors } from "@/db/schema";

export const CART_COOKIE = "dam_cart";
export const FREE_SHIPPING_THRESHOLD = 150000;
export const SHIPPING_FEE = 2000;

export type CartLine = {
  itemId: number;
  quantity: number;
  productId: number;
  name: string;
  slug: string;
  imageUrl: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  vendorId: number;
  vendorName: string;
  vendorSlug: string;
};

export type CartSummary = {
  id: string | null;
  lines: CartLine[];
  count: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
};

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
});

function emptyCart(): CartSummary {
  return {
    id: null,
    lines: [],
    count: 0,
    subtotal: 0,
    shippingFee: 0,
    total: 0,
    freeShippingRemaining: FREE_SHIPPING_THRESHOLD,
  };
}

export function summarise(lines: CartLine[]): CartSummary {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return {
    id: null,
    lines,
    count,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
  };
}

export async function readCartId(): Promise<string | null> {
  try {
    const store = await cookies();
    return store.get(CART_COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}

export async function getCartLines(cartId: string | null): Promise<CartLine[]> {
  if (!cartId) return [];
  const rows = await db
    .select({
      itemId: cartItems.id,
      quantity: cartItems.quantity,
      productId: products.id,
      name: products.name,
      slug: products.slug,
      imageUrl: products.imageUrl,
      price: products.price,
      comparePrice: products.comparePrice,
      stock: products.stock,
      vendorId: vendors.id,
      vendorName: vendors.storeName,
      vendorSlug: vendors.slug,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .where(and(eq(cartItems.cartId, cartId), eq(products.isActive, true)))
    .orderBy(cartItems.id);
  return rows;
}

export async function getCart(): Promise<CartSummary> {
  const id = await readCartId();
  if (!id) return emptyCart();
  const lines = await getCartLines(id);
  const summary = summarise(lines);
  return { ...summary, id };
}

export async function getCartCount(): Promise<number> {
  const cart = await getCart();
  return cart.count;
}

/** Returns the cookie cart id, creating a persistent cart row when needed. */
export async function ensureCart(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing) {
    const rows = await db.select({ id: carts.id }).from(carts).where(eq(carts.id, existing)).limit(1);
    if (rows.length > 0) return existing;
    await db.insert(carts).values({ id: existing });
    return existing;
  }
  const id = randomBytes(16).toString("hex");
  await db.insert(carts).values({ id });
  store.set(CART_COOKIE, id, cookieOptions());
  return id;
}

/** Called right after sign-in / sign-up so guest carts survive authentication. */
export async function mergeCartIntoAccount(userId: number): Promise<void> {
  const store = await cookies();
  const cookieId = store.get(CART_COOKIE)?.value;
  const owned = await db.select().from(carts).where(eq(carts.userId, userId));

  if (!cookieId) {
    const reusable = owned[0];
    if (reusable) {
      store.set(CART_COOKIE, reusable.id, cookieOptions());
      return;
    }
    const id = randomBytes(16).toString("hex");
    await db.insert(carts).values({ id, userId });
    store.set(CART_COOKIE, id, cookieOptions());
    return;
  }

  const guest = await db.select().from(carts).where(eq(carts.id, cookieId)).limit(1);
  if (guest.length === 0) {
    await db.insert(carts).values({ id: cookieId, userId });
  } else if (!guest[0].userId) {
    await db.update(carts).set({ userId }).where(eq(carts.id, cookieId));
  }

  for (const cart of owned) {
    if (cart.id === cookieId) continue;
    const items = await db.select().from(cartItems).where(eq(cartItems.cartId, cart.id));
    for (const item of items) {
      await db
        .insert(cartItems)
        .values({ cartId: cookieId, productId: item.productId, quantity: item.quantity })
        .onConflictDoUpdate({
          target: [cartItems.cartId, cartItems.productId],
          set: { quantity: sql`${cartItems.quantity} + ${item.quantity}` },
        });
    }
    await db.delete(carts).where(eq(carts.id, cart.id));
  }
}

export async function clearCart(cartId: string): Promise<void> {
  await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
}
