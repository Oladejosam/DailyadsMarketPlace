import Link from "next/link";
import { BadgeCheck, MapPin, Store } from "lucide-react";
import { EmptyState, Stars } from "@/components/ui";
import { getVendors } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function VendorsPage() {
  const vendorRows = await getVendors({ status: "approved" });

  return (
    <div className="container-page py-6">
      <div className="rounded-2xl bg-gradient-to-r from-ink to-[#2b1a06] p-6 text-white sm:p-8">
        <span className="rounded-full bg-brand/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
          Verified stores
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Meet the vendors behind the marketplace</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          {vendorRows.length} independent Nigerian businesses selling on Daily Ads Marketplace. Every store is
          identity-verified, rated by real buyers and covered by our buyer protection promise.
        </p>
      </div>

      {vendorRows.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No vendors yet" description="Vendor stores will appear here once approved." href="/vendor/apply" actionLabel="Become a vendor" />
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vendorRows.map(({ vendor, productCount }) => (
            <div key={vendor.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="relative h-28 bg-slate-200">
                {vendor.bannerUrl && <img src={vendor.bannerUrl} alt="" className="h-full w-full object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-ink">
                  <BadgeCheck className="h-3 w-3 text-sky-500" /> Verified
                </span>
                <div className="absolute bottom-2 left-3 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-extrabold text-white">
                    {vendor.storeName.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{vendor.storeName}</p>
                    <p className="flex items-center gap-1 text-[10px] text-slate-200">
                      <MapPin className="h-3 w-3" /> {vendor.location}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-3">
                <p className="line-clamp-2 min-h-[2.5rem] text-xs text-slate-600">{vendor.tagline || vendor.description}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1">
                    <Stars score={vendor.ratingScore} />
                    <span className="font-bold text-ink">{(vendor.ratingScore / 10).toFixed(1)}</span>
                    <span className="text-slate-400">({vendor.reviewCount})</span>
                  </span>
                  <span className="text-slate-500">{productCount} products</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/vendors/${vendor.slug}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-dark"
                  >
                    <Store className="h-3.5 w-3.5" /> Visit store
                  </Link>
                  <Link
                    href={`/products?vendor=${vendor.slug}`}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-soft hover:border-brand"
                  >
                    Shop
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
