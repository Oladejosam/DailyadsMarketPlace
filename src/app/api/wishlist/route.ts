import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { getCurrentUser, jsonError } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to save items", 401);

  const body = (await request.json().catch(() => ({}))) as { productId?: number };
  const productId = Number(body.productId);
  if (!productId) return jsonError("A product is required");

  const existing = await db
    .select()
    .from(wishlistItems)
    .where(and(eq(wishlistItems.userId, user.id), eq(wishlistItems.productId, productId)))
    .limit(1);

  if (existing[0]) {
    await db.delete(wishlistItems).where(eq(wishlistItems.id, existing[0].id));
    return Response.json({ ok: true, saved: false });
  }

  await db.insert(wishlistItems).values({ userId: user.id, productId });
  return Response.json({ ok: true, saved: true });
}
