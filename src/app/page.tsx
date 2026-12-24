import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Headphones,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Zap,
} from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { FlashCountdown } from "@/components/product-extras";
import { SectionHeading, Stars } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatCompact, formatNaira } from "@/lib/format";
import {
  getDeals,
  getFeatured,
  getNewArrivals,
  getVendors,
  getWishlistProductIds,
  listCategories,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, deals, featured, arrivals, vendorRows, user] = await Promise.all([
    listCategories(),
    getDeals(10),
    getFeatured(10),
    getNewArrivals(5),
    getVendors({ limit: 4, status: "approved" }),
    getCurrentUser(),
  ]);
  const savedIds = user ? await getWishlistProductIds(user.id) : [];
  const isLoggedIn = Boolean(user);
  const heroDeal = deals[0];

  return (
    <div className="pb-4">
      {/* Hero */}
      <section className="container-page mt-4">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="relative min-h-[330px] overflow-hidden rounded-2xl bg-ink sm:min-h-[380px]">
            <img
              src="/images/hero-shopping.jpg"
              alt="Shoppers with Daily Ads Marketplace parcels"
              className="absolute inset-0 h-full w-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/10" />
            <div className="relative z-10 flex h-full max-w-xl flex-col justify-center gap-4 p-6 sm:p-10">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/40 bg-brand/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
                <Sparkles className="h-3.5 w-3.5" /> The everyday marketplace
              </span>
              <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.7rem]">
                Shop everything.<br />
                <span className="text-brand">From vendors you can trust.</span>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-slate-300">
                Phones, fashion, groceries and home essentials from {vendorRows.length > 0 ? "800+" : "verified"} independent
                Nigerian stores. Fast delivery, real warranties and pay on delivery.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/products"
                  className="flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
                >
                  Start shopping <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/sell"
                  className="flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Store className="h-4 w-4" /> Sell on Daily Ads
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-mint" /> Verified vendors</span>
                <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-brand" /> 1–3 day delivery</span>
                <span className="flex items-center gap-1.5"><Banknote className="h-4 w-4 text-brand" /> Pay on delivery</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {heroDeal && (
              <Link
                href="/products?deals=1"
                className="group relative flex overflow-hidden rounded-2xl border border-brand/20 bg-brand-light p-4"
              >
                <div className="relative z-10 flex flex-1 flex-col justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      <Zap className="h-3 w-3" /> Deal of the day
                    </span>
                    <p className="mt-2 line-clamp-2 text-sm font-extrabold text-ink">{heroDeal.name}</p>
                    <p className="mt-1 text-lg font-extrabold text-brand-deep">{formatNaira(heroDeal.price)}</p>
                    {heroDeal.comparePrice && (
                      <p className="text-[11px] text-slate-500 line-through">{formatNaira(heroDeal.comparePrice)}</p>
                    )}
                  </div>
                  <span className="flex items-center gap-1 text-xs font-bold text-brand-deep">
                    Grab the deal <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <img
                  src={heroDeal.imageUrl}
                  alt=""
                  className="absolute -bottom-4 -right-4 h-32 w-32 rounded-xl object-cover shadow-lg transition group-hover:scale-105 sm:h-36 sm:w-36"
                />
              </Link>
            )}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0b3b2e] p-5 text-white">
              <div className="relative z-10">
                <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">For business owners</span>
                <p className="mt-2 text-lg font-extrabold leading-tight">Your store, in front of thousands of buyers.</p>
                <p className="mt-1 text-xs text-emerald-100/80">Zero setup fees. Weekly payouts. Free store analytics.</p>
              </div>
              <Link
                href="/sell"
                className="relative z-10 mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0b3b2e] hover:bg-emerald-50"
              >
                Become a vendor <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <div className="pattern-grid absolute inset-0 opacity-30" />
            </div>
          </div>
        </div>
      </section>

      {/* Value strip */}
      <section className="container-page mt-3">
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:grid-cols-4">
          {[
            { icon: Truck, title: "Free delivery", copy: "On orders above ₦150,000" },
            { icon: ShieldCheck, title: "Buyer protection", copy: "7-day return window" },
            { icon: Banknote, title: "Pay on delivery", copy: "Available in 24 cities" },
            { icon: Headphones, title: "24/7 support", copy: "Chat, call or WhatsApp" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand-deep">
                <item.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-ink">{item.title}</p>
                <p className="truncate text-[10px] text-slate-500">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page mt-6">
        <SectionHeading title="Shop by category" subtitle="Everything you need, arranged for you" href="/products" linkLabel="Browse all" />
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-light text-2xl transition group-hover:bg-brand group-hover:scale-105">
                {category.icon}
              </span>
              <span className="text-[11px] font-bold leading-tight text-ink sm:text-xs">{category.name}</span>
              <span className="hidden text-[10px] leading-tight text-slate-500 lg:block">{category.tagline}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals */}
      <section className="container-page mt-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-rose-600 via-brand-dark to-brand px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-lg font-extrabold text-white">
                <Zap className="h-5 w-5 fill-white" /> Flash deals
              </span>
              <span className="hidden rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white sm:block">
                Up to 40% off
              </span>
            </div>
            <div className="flex items-center gap-3">
              <FlashCountdown />
              <Link href="/products?deals=1" className="flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25">
                See all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <div className="p-3">
            <ProductGrid products={deals.slice(0, 5)} savedIds={savedIds} isLoggedIn={isLoggedIn} />
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="container-page mt-8">
        <SectionHeading
          title="Top picks for you"
          subtitle="Best rated products from our verified stores"
          href="/products?sort=rating"
          linkLabel="View more"
        />
        <ProductGrid products={featured} savedIds={savedIds} isLoggedIn={isLoggedIn} />
      </section>

      {/* Vendor spotlight */}
      <section className="container-page mt-10">
        <SectionHeading
          title="Vendors making moves"
          subtitle="Independent stores with outstanding service"
          href="/vendors"
          linkLabel="All vendors"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {vendorRows.map(({ vendor, productCount }) => (
            <Link
              key={vendor.id}
              href={`/vendors/${vendor.slug}`}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative h-24 overflow-hidden bg-slate-200">
                {vendor.bannerUrl && (
                  <img src={vendor.bannerUrl} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                <span className="absolute bottom-2 left-3 flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-ink">
                  <BadgeCheck className="h-3 w-3 text-sky-500" /> Verified
                </span>
              </div>
              <div className="p-3">
                <p className="flex items-center gap-1 text-sm font-bold text-ink">
                  {vendor.storeName}
                </p>
                <p className="line-clamp-1 text-[11px] text-slate-500">{vendor.tagline}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1">
                    <Stars score={vendor.ratingScore} />
                    <span className="font-bold text-ink">{(vendor.ratingScore / 10).toFixed(1)}</span>
                  </span>
                  <span className="text-slate-500">{productCount} products</span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                  <MapPin className="h-3 w-3" /> {vendor.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Become a vendor */}
      <section className="container-page mt-10">
        <div className="overflow-hidden rounded-2xl bg-ink">
          <div className="grid items-stretch lg:grid-cols-2">
            <div className="relative min-h-[240px]">
              <img src="/images/vendor-workspace.jpg" alt="Vendor packing orders" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ink/60 lg:to-ink" />
            </div>
            <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
              <span className="w-fit rounded-full bg-brand/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
                Sell on Daily Ads
              </span>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Turn your hustle into a storefront buyers trust.
              </h2>
              <p className="text-sm text-slate-300">
                Join 800+ vendors reaching buyers in all 36 states. Get a branded store page, free product
                analytics, and payouts every week — with zero listing fees.
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { icon: Store, title: "Create a store", copy: "Free in 2 minutes" },
                  { icon: Sparkles, title: "List products", copy: "Unlimited listings" },
                  { icon: TrendingUp, title: "Get paid", copy: "Weekly payouts" },
                ].map((step) => (
                  <div key={step.title} className="rounded-lg border border-white/10 bg-white/5 p-3">
                    <step.icon className="h-4 w-4 text-brand" />
                    <p className="mt-1.5 text-xs font-bold text-white">{step.title}</p>
                    <p className="text-[10px] text-slate-400">{step.copy}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/vendor/apply" className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">
                  Open your store
                </Link>
                <Link href="/sell" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                  How selling works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals + stats */}
      <section className="container-page mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <SectionHeading title="Just landed" subtitle="Fresh stock from new and trusted vendors" href="/products?sort=newest" />
          <ProductGrid products={arrivals} savedIds={savedIds} isLoggedIn={isLoggedIn} className="lg:grid-cols-3 xl:grid-cols-5" />
        </div>
        <aside className="flex flex-col gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Marketplace at a glance</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: "Products", value: "12.4k+" },
                { label: "Vendors", value: "860+" },
                { label: "States served", value: "36" },
                { label: "Avg. rating", value: "4.8★" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg bg-slate-50 p-2.5">
                  <p className="text-base font-extrabold text-ink">{stat.value}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-lg bg-brand-light p-3">
              <p className="text-xs font-bold text-brand-deep">Free delivery unlocked at ₦150,000</p>
              <p className="mt-1 text-[11px] text-slate-600">
                Spend {formatCompact(150000)} in one order and delivery is on us, nationwide.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <p className="mt-1.5 text-sm font-bold text-emerald-900">Shop with confidence</p>
            <p className="mt-1 text-[11px] leading-relaxed text-emerald-800">
              Every vendor is identity-verified. Payments are held until your order is delivered, and
              returns are picked up from your doorstep.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
