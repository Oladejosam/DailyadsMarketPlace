import { and, asc, count, desc, eq, gte, ilike, inArray, lte, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  orderItems,
  orders,
  products,
  reviews,
  users,
  vendors,
} from "@/db/schema";

export type ProductCard = {
  id: number;
  name: string;
  slug: string;
  brand: string;
  price: number;
  comparePrice: number | null;
  imageUrl: string;
  ratingScore: number;
  reviewCount: number;
  sold: number;
  stock: number;
  isDeal: boolean;
  isFeatured: boolean;
  categoryId: number;
  categoryName: string;
  vendorId: number;
  vendorName: string;
  vendorSlug: string;
  createdAt: Date;
};

const productCardSelect = {
  id: products.id,
  name: products.name,
  slug: products.slug,
  brand: products.brand,
  price: products.price,
  comparePrice: products.comparePrice,
  imageUrl: products.imageUrl,
  ratingScore: products.ratingScore,
  reviewCount: products.reviewCount,
  sold: products.sold,
  stock: products.stock,
  isDeal: products.isDeal,
  isFeatured: products.isFeatured,
  categoryId: products.categoryId,
  categoryName: categories.name,
  vendorId: vendors.id,
  vendorName: vendors.storeName,
  vendorSlug: vendors.slug,
  createdAt: products.createdAt,
};

export async function listCategories() {
  return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function getCategoryBySlug(slug: string) {
  const rows = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export type ProductFilters = {
  q?: string;
  category?: string;
  vendorSlug?: string;
  vendorId?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
  dealsOnly?: boolean;
  inStockOnly?: boolean;
};

export async function listProducts(filters: ProductFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 12;
  const conditions = [eq(products.isActive, true)];

  if (filters.q) {
    const needle = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(products.name, needle),
        ilike(products.description, needle),
        ilike(products.brand, needle),
        ilike(vendors.storeName, needle),
      )!,
    );
  }
  if (filters.category) conditions.push(eq(categories.slug, filters.category));
  if (filters.vendorSlug) conditions.push(eq(vendors.slug, filters.vendorSlug));
  if (filters.vendorId) conditions.push(eq(products.vendorId, filters.vendorId));
  if (filters.minPrice !== undefined) conditions.push(gte(products.price, filters.minPrice));
  if (filters.maxPrice !== undefined) conditions.push(lte(products.price, filters.maxPrice));
  if (filters.dealsOnly) conditions.push(eq(products.isDeal, true));
  if (filters.inStockOnly) conditions.push(gte(products.stock, 1));

  const where = and(...conditions);

  const orderBy = (() => {
    switch (filters.sort) {
      case "price-asc":
        return asc(products.price);
      case "price-desc":
        return desc(products.price);
      case "rating":
        return desc(products.ratingScore);
      case "newest":
        return desc(products.createdAt);
      default:
        return desc(products.sold);
    }
  })();

  const items = await db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const totalRows = await db
    .select({ value: count() })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where);

  const total = Number(totalRows[0]?.value ?? 0);
  return { items, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getProductBySlug(slug: string) {
  const rows = await db
    .select({
      product: products,
      category: categories,
      vendor: vendors,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .where(eq(products.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getRelatedProducts(categoryId: number, excludeId: number, limit = 5) {
  return db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), eq(products.categoryId, categoryId), ne(products.id, excludeId)))
    .orderBy(desc(products.sold))
    .limit(limit);
}

export async function getProductReviews(productId: number) {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt))
    .limit(20);
}

export async function getDeals(limit = 8) {
  return db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), eq(products.isDeal, true)))
    .orderBy(desc(products.sold))
    .limit(limit);
}

export async function getFeatured(limit = 12) {
  return db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), eq(products.isFeatured, true)))
    .orderBy(desc(products.ratingScore))
    .limit(limit);
}

export async function getNewArrivals(limit = 8) {
  return db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.isActive, true))
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

export async function getVendors(options: { limit?: number; status?: string } = {}) {
  const conditions = options.status ? [eq(vendors.status, options.status)] : [];
  const query = db
    .select({
      vendor: vendors,
      productCount: sql<number>`count(${products.id})`.mapWith(Number),
    })
    .from(vendors)
    .leftJoin(products, and(eq(products.vendorId, vendors.id), eq(products.isActive, true)))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(vendors.id)
    .orderBy(desc(vendors.ratingScore));
  if (options.limit) return query.limit(options.limit);
  return query;
}

export async function getVendorBySlug(slug: string) {
  const rows = await db.select().from(vendors).where(eq(vendors.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getVendorProducts(vendorId: number) {
  return db
    .select({
      product: products,
      categoryName: categories.name,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.vendorId, vendorId))
    .orderBy(desc(products.createdAt));
}

export async function getVendorOrders(vendorId: number) {
  return db
    .select({
      item: orderItems,
      order: orders,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(eq(orderItems.vendorId, vendorId))
    .orderBy(desc(orders.createdAt));
}

export async function getVendorStats(vendorId: number) {
  const [productRows, itemRows] = await Promise.all([
    db.select({ value: count() }).from(products).where(eq(products.vendorId, vendorId)),
    db
      .select({
        revenue: sql<number>`coalesce(sum(${orderItems.unitPrice} * ${orderItems.quantity}), 0)`.mapWith(Number),
        units: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`.mapWith(Number),
        orderCount: sql<number>`count(distinct ${orderItems.orderId})`.mapWith(Number),
      })
      .from(orderItems)
      .where(and(eq(orderItems.vendorId, vendorId), ne(orderItems.status, "cancelled"))),
  ]);
  return {
    products: Number(productRows[0]?.value ?? 0),
    revenue: itemRows[0]?.revenue ?? 0,
    units: itemRows[0]?.units ?? 0,
    orders: itemRows[0]?.orderCount ?? 0,
  };
}

export async function getUserOrders(userId: number) {
  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}

export async function getOrderByNumber(orderNumber: string) {
  const rows = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  const order = rows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function getAdminStats() {
  const [revenueRows, orderRows, productRows, vendorRows, buyerRows] = await Promise.all([
    db
      .select({ value: sql<number>`coalesce(sum(${orders.total}), 0)`.mapWith(Number) })
      .from(orders)
      .where(ne(orders.status, "cancelled")),
    db.select({ value: count() }).from(orders),
    db.select({ value: count() }).from(products),
    db.select({ value: count() }).from(vendors),
    db.select({ value: count() }).from(users),
  ]);
  return {
    revenue: revenueRows[0]?.value ?? 0,
    orders: Number(orderRows[0]?.value ?? 0),
    products: Number(productRows[0]?.value ?? 0),
    vendors: Number(vendorRows[0]?.value ?? 0),
    users: Number(buyerRows[0]?.value ?? 0),
  };
}

export async function getAllOrders(limit = 50) {
  return db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
}

export async function getWishlist(userId: number) {
  const { wishlistItems } = await import("@/db/schema");
  return db
    .select(productCardSelect)
    .from(wishlistItems)
    .innerJoin(products, eq(wishlistItems.productId, products.id))
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt));
}

export async function getWishlistProductIds(userId: number): Promise<number[]> {
  const { wishlistItems } = await import("@/db/schema");
  const rows = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(eq(wishlistItems.userId, userId));
  return rows.map((row) => row.productId);
}

export async function getProductsForAdmin() {
  return db
    .select({
      product: products,
      vendorName: vendors.storeName,
      categoryName: categories.name,
    })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt));
}

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return db
    .select(productCardSelect)
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(inArray(products.id, ids));
}
