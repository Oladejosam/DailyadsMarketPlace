import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, MapPin, Package, Phone, Star } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { EmptyState, SectionHeading } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getVendorBySlug, getWishlistProductIds, listProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function VendorStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();

  const [{ items, total }, user] = await Promise.all([
    listProducts({ vendorSlug: slug, pageSize: 40, sort: "popular" }),
    getCurrentUser(),
  ]);
  const savedIds = user ? await getWishlistProductIds(user.id) : [];

  return (
    <div className="container-page py-5">
      <div className="relative overflow-hidden rounded-2xl bg-ink">
        <div className="h-32 w-full sm:h-44">
          {vendor.bannerUrl && <img src={vendor.bannerUrl} alt="" className="h-full w-full object-cover opacity-80" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="relative -mt-14 px-4 pb-5 sm:px-6">
          <div className="flex flex-wrap items-end gap-4">
            <span className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-ink bg-brand text-2xl font-extrabold text-white shadow-xl">
              {vendor.storeName.slice(0, 2).toUpperCase()}
            </span>
            <div className="flex-1 pb-1">
              <h1 className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-white sm:text-2xl">
                {vendor.storeName}
                <span className="flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  <BadgeCheck className="h-3 w-3 text-sky-400" /> Verified store
                </span>
                {vendor.status !== "approved" && (
                  <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">{vendor.status}</span>
                )}
              </h1>
              <p className="text-xs text-slate-300">{vendor.tagline}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-brand" /> {vendor.location}</span>
                <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-brand text-brand" /> {(vendor.ratingScore / 10).toFixed(1)} ({vendor.reviewCount} reviews)</span>
                <span className="flex items-center gap-1"><Package className="h-3 w-3 text-brand" /> {total} products</span>
                <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3 text-brand" /> Since {formatDate(vendor.createdAt)}</span>
                {vendor.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3 text-brand" /> {vendor.phone}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          <SectionHeading
            title={`All products from ${vendor.storeName}`}
            subtitle={`${total} active listings`}
            href={`/products?vendor=${vendor.slug}`}
            linkLabel="Open filter view"
          />
          {items.length === 0 ? (
            <EmptyState title="No products listed yet" description="This store is setting up its shelves. Check back soon." href="/products" actionLabel="Browse other products" />
          ) : (
            <ProductGrid products={items} savedIds={savedIds} isLoggedIn={Boolean(user)} />
          )}
        </section>

        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-bold text-ink">About this store</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{vendor.description}</p>
            <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px]">
              <div className="flex justify-between"><dt className="text-slate-500">Store rating</dt><dd className="font-bold text-ink">{(vendor.ratingScore / 10).toFixed(1)} / 5</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Ships from</dt><dd className="font-bold text-ink">{vendor.location}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Listings</dt><dd className="font-bold text-ink">{total}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Returns</dt><dd className="font-bold text-emerald-600">7 days</dd></div>
            </dl>
          </div>
          <div className="rounded-xl bg-brand-light p-4">
            <p className="text-xs font-bold text-brand-deep">Buyer protection</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
              Orders from verified stores are covered by Daily Ads buyer protection. Report an issue within
              7 days and we&apos;ll arrange a return or refund.
            </p>
            <Link href="/track" className="mt-2 inline-block text-[11px] font-bold text-brand-deep underline">
              Track an order →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
