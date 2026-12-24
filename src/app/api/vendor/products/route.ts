import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { getCurrentVendor, jsonError } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function POST(request: Request) {
  const session = await getCurrentVendor();
  if (!session?.vendor) return jsonError("Create a vendor store first", 403);
  if (session.vendor.status !== "approved") {
    return jsonError("Your store is pending approval. You can add products once approved.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(body.name ?? "").trim();
  const description = String(body.description ?? "").trim();
  const categoryId = Number(body.categoryId);
  const price = Math.round(Number(body.price));
  const comparePrice = body.comparePrice ? Math.round(Number(body.comparePrice)) : null;
  const stock = Math.round(Number(body.stock ?? 0));
  const imageUrl = String(body.imageUrl ?? "").trim();
  const brand = String(body.brand ?? "Daily Ads").trim() || "Daily Ads";

  if (name.length < 4) return jsonError("Enter a descriptive product name");
  if (!categoryId) return jsonError("Choose a category");
  if (!Number.isFinite(price) || price < 100) return jsonError("Enter a valid price (at least ₦100)");
  if (!Number.isFinite(stock) || stock < 0) return jsonError("Enter the available stock");
  if (!imageUrl || !/^https?:\/\//.test(imageUrl)) return jsonError("Add a valid image URL");

  const categoryExists = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.id, categoryId))
    .limit(1);
  if (categoryExists.length === 0) return jsonError("That category does not exist");

  let slug = slugify(name) || `product-${Date.now()}`;
  const clash = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
  if (clash.length > 0) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const galleryInput = Array.isArray(body.gallery) ? body.gallery.map(String) : String(body.gallery ?? "").split("\n");
  const gallery = galleryInput.map((value) => value.trim()).filter((value) => /^https?:\/\//.test(value));
  const highlightsInput = Array.isArray(body.highlights)
    ? body.highlights.map(String)
    : String(body.highlights ?? "").split("\n");
  const highlights = highlightsInput.map((value) => value.trim()).filter(Boolean).slice(0, 8);

  const [created] = await db
    .insert(products)
    .values({
      vendorId: session.vendor.id,
      categoryId,
      name,
      slug,
      brand,
      description,
      highlights,
      price,
      comparePrice: comparePrice && comparePrice > price ? comparePrice : null,
      stock,
      imageUrl,
      gallery: [imageUrl, ...gallery.filter((value) => value !== imageUrl)],
      isDeal: Boolean(body.isDeal),
      isFeatured: false,
      isActive: body.isActive === undefined ? true : Boolean(body.isActive),
    })
    .returning({ id: products.id, slug: products.slug });

  return Response.json({ ok: true, id: created.id, slug: created.slug });
}
