import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getCurrentVendor, jsonError } from "@/lib/auth";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getCurrentVendor();
  if (!session?.vendor) return jsonError("Not authorised", 403);

  const { id } = await context.params;
  const productId = Number(id);
  const owned = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.vendorId, session.vendor.id)))
    .limit(1);
  if (owned.length === 0) return jsonError("Product not found in your store", 404);

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(body.name ?? owned[0].name).trim();
  const price = Math.round(Number(body.price ?? owned[0].price));
  const stock = Math.round(Number(body.stock ?? owned[0].stock));
  const categoryId = Number(body.categoryId ?? owned[0].categoryId);
  const imageUrl = String(body.imageUrl ?? owned[0].imageUrl).trim();
  const comparePriceRaw = body.comparePrice === "" || body.comparePrice === null || body.comparePrice === undefined
    ? null
    : Math.round(Number(body.comparePrice));

  if (name.length < 4) return jsonError("Enter a descriptive product name");
  if (!Number.isFinite(price) || price < 100) return jsonError("Enter a valid price");
  if (!Number.isFinite(stock) || stock < 0) return jsonError("Enter valid stock");
  if (!/^https?:\/\//.test(imageUrl)) return jsonError("Add a valid image URL");

  const galleryInput = Array.isArray(body.gallery) ? body.gallery.map(String) : String(body.gallery ?? "").split("\n");
  const gallery = galleryInput.map((value) => value.trim()).filter((value) => /^https?:\/\//.test(value));
  const highlightsInput = Array.isArray(body.highlights)
    ? body.highlights.map(String)
    : String(body.highlights ?? "").split("\n");
  const highlights = highlightsInput.map((value) => value.trim()).filter(Boolean).slice(0, 8);

  await db
    .update(products)
    .set({
      name,
      brand: String(body.brand ?? owned[0].brand).trim() || owned[0].brand,
      description: String(body.description ?? owned[0].description).trim(),
      highlights,
      price,
      comparePrice: comparePriceRaw && comparePriceRaw > price ? comparePriceRaw : null,
      stock,
      categoryId,
      imageUrl,
      gallery: [imageUrl, ...gallery.filter((value) => value !== imageUrl)],
      isDeal: Boolean(body.isDeal),
      isActive: body.isActive === undefined ? owned[0].isActive : Boolean(body.isActive),
    })
    .where(eq(products.id, productId));

  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getCurrentVendor();
  if (!session?.vendor) return jsonError("Not authorised", 403);
  const { id } = await context.params;
  const productId = Number(id);

  const result = await db
    .delete(products)
    .where(and(eq(products.id, productId), eq(products.vendorId, session.vendor.id)))
    .returning({ id: products.id });

  if (result.length === 0) return jsonError("Product not found in your store", 404);
  return Response.json({ ok: true });
}
