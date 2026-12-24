import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, vendors } from "@/db/schema";
import { getCurrentUser, getCurrentVendor, jsonError } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to continue", 401);

  const body = (await request.json().catch(() => ({}))) as Record<string, string | undefined>;
  const action = body.action ?? "";

  if (action === "apply") {
    const existing = await db.select({ id: vendors.id }).from(vendors).where(eq(vendors.userId, user.id)).limit(1);
    if (existing.length > 0) return jsonError("You already have a store on Daily Ads Market", 409);

    const storeName = (body.storeName ?? "").trim();
    const description = (body.description ?? "").trim();
    if (storeName.length < 3) return jsonError("Enter your store name");
    if (description.length < 20) return jsonError("Tell buyers about your store (at least 20 characters)");

    let slug = slugify(storeName) || `store-${user.id}`;
    const clash = await db.select({ id: vendors.id }).from(vendors).where(eq(vendors.slug, slug)).limit(1);
    if (clash.length > 0) slug = `${slug}-${user.id}`;

    await db.insert(vendors).values({
      userId: user.id,
      storeName,
      slug,
      tagline: (body.tagline ?? "").trim().slice(0, 120),
      description,
      location: (body.location ?? "Lagos, Nigeria").trim(),
      phone: (body.phone ?? "").trim() || user.phone,
      status: "pending",
    });
    await db.update(users).set({ role: "vendor" }).where(eq(users.id, user.id));

    return Response.json({ ok: true, slug });
  }

  if (action === "update-store") {
    const session = await getCurrentVendor();
    if (!session?.vendor) return jsonError("No store found for this account", 404);

    const storeName = (body.storeName ?? "").trim();
    if (storeName.length < 3) return jsonError("Enter your store name");

    await db
      .update(vendors)
      .set({
        storeName,
        tagline: (body.tagline ?? "").trim().slice(0, 120),
        description: (body.description ?? "").trim(),
        location: (body.location ?? session.vendor.location).trim(),
        phone: (body.phone ?? "").trim() || session.vendor.phone,
        bannerUrl: (body.bannerUrl ?? "").trim() || session.vendor.bannerUrl,
      })
      .where(eq(vendors.id, session.vendor.id));

    return Response.json({ ok: true });
  }

  return jsonError("Unknown action");
}
