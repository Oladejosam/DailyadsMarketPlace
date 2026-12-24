import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Banknote,
  ChevronRight,
  MapPin,
  PackageCheck,
  RefreshCcw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { AddToCartButton, BuyNowButton, WishlistButton } from "@/components/cart-buttons";
import { ProductGallery, ReviewForm } from "@/components/product-extras";
import { EmptyState, SectionHeading, Stars } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { discountPercent, formatDate, formatNaira } from "@/lib/format";
import {
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
  getWishlistProductIds,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const record = await getProductBySlug(slug);
  if (!record) notFound();

  const { product, category, vendor } = record;
  const [reviews, related, user] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product.categoryId, product.id, 5),
    getCurrentUser(),
  ]);
  const savedIds = user ? await getWishlistProductIds(user.id) : [];
  const discount = discountPercent(product.price, product.comparePrice);
  const gallery = Array.from(new Set([product.imageUrl, ...(product.gallery ?? [])]));
  const ratingBreakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  return (
    <div className="container-page py-5">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
        <Link href="/" className="hover:text-brand-dark">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-brand-dark">Products</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/products?category=${category.slug}`} className="hover:text-brand-dark">{category.name}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="line-clamp-1 font-semibold text-ink">{product.name}</span>
      </nav>

      <div className="mt-3 grid gap-5 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <ProductGallery images={gallery} name={product.name} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Truck, label: "Fast delivery" },
              { icon: RefreshCcw, label: "7-day returns" },
              { icon: ShieldCheck, label: "Buyer protection" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-2">
                <item.icon className="mx-auto h-4 w-4 text-brand" />
                <p className="mt-1 text-[10px] font-semibold text-ink-soft">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/products?category=${category.slug}`} className="rounded bg-brand-light px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-deep">
                {category.name}
              </Link>
              {product.isDeal && (
                <span className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Flash deal</span>
              )}
              <span className="text-[11px] text-slate-400">Brand: {product.brand}</span>
            </div>

            <h1 className="mt-2 text-xl font-extrabold leading-snug text-ink sm:text-2xl">{product.name}</h1>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <Stars score={product.ratingScore} size="md" />
              <span className="font-bold text-ink">{(product.ratingScore / 10).toFixed(1)}</span>
              <Link href="#reviews" className="text-slate-500 underline hover:text-brand-dark">
                {product.reviewCount} reviews
              </Link>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500">{product.sold} sold</span>
            </div>

            <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-3">
              <span className="text-3xl font-extrabold text-ink">{formatNaira(product.price)}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <>
                  <span className="text-sm text-slate-400 line-through">{formatNaira(product.comparePrice)}</span>
                  <span className="rounded bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-600">
                    Save {formatNaira(product.comparePrice - product.price)} ({discount}%)
                  </span>
                </>
              )}
            </div>

            <p className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${product.stock > 0 ? "text-emerald-600" : "text-rose-600"}`}>
              <PackageCheck className="h-4 w-4" />
              {product.stock > 0 ? `In stock · ${product.stock} available` : "Currently out of stock"}
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <AddToCartButton productId={product.id} stock={product.stock} label="Add to cart" className="flex-1 py-3" />
              <div className="flex-1">
                <BuyNowButton productId={product.id} stock={product.stock} />
              </div>
              <div className="sm:w-auto">
                <WishlistButton
                  productId={product.id}
                  saved={savedIds.includes(product.id)}
                  isLoggedIn={Boolean(user)}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-2 rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 sm:grid-cols-2">
              <p className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-brand" /> Delivery in 1–3 working days</p>
              <p className="flex items-center gap-1.5"><Banknote className="h-4 w-4 text-brand" /> Pay on delivery available</p>
              <p className="flex items-center gap-1.5"><RefreshCcw className="h-4 w-4 text-brand" /> Free returns within 7 days</p>
              <p className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand" /> Money-back guarantee</p>
            </div>
          </div>

          <Link
            href={`/vendors/${vendor.slug}`}
            className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-light text-brand-deep">
              <Store className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-sm font-bold text-ink">
                {vendor.storeName} <BadgeCheck className="h-4 w-4 text-sky-500" />
              </p>
              <p className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {vendor.location}</span>
                <span className="flex items-center gap-1"><Stars score={vendor.ratingScore} /> {(vendor.ratingScore / 10).toFixed(1)}</span>
              </p>
            </div>
            <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-soft">Visit store</span>
          </Link>

          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-sm font-bold text-ink">About this product</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>
            {(product.highlights ?? []).length > 0 && (
              <>
                <h3 className="mt-4 text-sm font-bold text-ink">Key features</h3>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {(product.highlights ?? []).map((highlight) => (
                    <li key={highlight} className="flex items-start gap-1.5 text-xs text-slate-600">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="mt-4 text-sm font-bold text-ink">Delivery & returns</h3>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
              <li>Lagos, Abuja & Port Harcourt: 1–2 working days.</li>
              <li>Other states: 2–4 working days. Delivery fee from ₦2,000, free over ₦150,000.</li>
              <li>Returns accepted within 7 days in original packaging. Refunds processed in 3–5 days.</li>
            </ul>
          </div>
        </div>
      </div>

      <section id="reviews" className="mt-8 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-extrabold text-ink">Ratings & reviews</h2>
          <div className="mt-3 flex items-center gap-4">
            <div>
              <p className="text-4xl font-extrabold text-ink">{(product.ratingScore / 10).toFixed(1)}</p>
              <Stars score={product.ratingScore} size="md" />
              <p className="mt-1 text-[11px] text-slate-500">{reviews.length} verified reviews</p>
            </div>
            <div className="flex-1 space-y-1">
              {ratingBreakdown.map((row) => (
                <div key={row.star} className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <span className="w-3">{row.star}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${reviews.length ? (row.count / reviews.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-3 text-right">{row.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <ReviewForm productId={product.id} canReview={Boolean(user)} />
          </div>
        </div>

        <div className="space-y-2">
          {reviews.length === 0 ? (
            <EmptyState title="No reviews yet" description="Be the first to review this product after your order arrives." />
          ) : (
            reviews.map((review) => (
              <article key={review.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-ink-soft">
                      {review.authorName.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ink">{review.authorName}</p>
                      <p className="text-[10px] text-slate-400">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <Stars score={review.rating * 10} />
                </div>
                {review.title && <p className="mt-2 text-sm font-semibold text-ink">{review.title}</p>}
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{review.body}</p>
                <p className="mt-2 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <BadgeCheck className="h-3 w-3" /> Verified purchase
                </p>
              </article>
            ))
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-8">
          <SectionHeading title="You may also like" subtitle={`More from ${category.name}`} href={`/products?category=${category.slug}`} />
          <ProductGrid products={related} savedIds={savedIds} isLoggedIn={Boolean(user)} />
        </section>
      )}
    </div>
  );
}
