import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";
import { getCurrentUser, jsonError } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to review this product", 401);

  const body = (await request.json().catch(() => ({}))) as {
    productId?: number;
    rating?: number;
    title?: string;
    body?: string;
  };

  const productId = Number(body.productId);
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const text = (body.body ?? "").trim();
  if (!productId) return jsonError("A product is required");
  if (text.length < 5) return jsonError("Please write at least a few words");

  const exists = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
  if (exists.length === 0) return jsonError("Product not found", 404);

  await db.insert(reviews).values({
    productId,
    userId: user.id,
    authorName: user.name,
    rating,
    title: (body.title ?? "").trim().slice(0, 120),
    body: text.slice(0, 1500),
  });

  const stats = await db
    .select({
      average: sql<number>`coalesce(avg(${reviews.rating}), 0)`.mapWith(Number),
      total: sql<number>`count(*)`.mapWith(Number),
    })
    .from(reviews)
    .where(eq(reviews.productId, productId));

  const average = stats[0]?.average ?? 5;
  const total = stats[0]?.total ?? 1;
  await db
    .update(products)
    .set({ ratingScore: Math.round(average * 10), reviewCount: total })
    .where(eq(products.id, productId));

  return Response.json({ ok: true });
}
