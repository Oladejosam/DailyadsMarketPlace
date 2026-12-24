import Link from "next/link";
import { Filter, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { EmptyState, Pagination } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import {
  getVendors,
  getWishlistProductIds,
  listCategories,
  listProducts,
} from "@/lib/queries";
import { formatNaira } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SORTS = [
  { value: "popular", label: "Popular" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "rating", label: "Top rated" },
];

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const q = raw("q")?.trim() ?? "";
  const category = raw("category") ?? "";
  const vendorSlug = raw("vendor") ?? "";
  const sort = raw("sort") ?? "popular";
  const page = Math.max(1, Number(raw("page") ?? 1) || 1);
  const minPrice = raw("min") ? Number(raw("min")) : undefined;
  const maxPrice = raw("max") ? Number(raw("max")) : undefined;
  const dealsOnly = raw("deals") === "1";

  const [{ items, total, pageCount }, categories, vendorRows, user] = await Promise.all([
    listProducts({
      q,
      category,
      vendorSlug,
      sort,
      page,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      dealsOnly,
      pageSize: 12,
    }),
    listCategories(),
    getVendors({ status: "approved" }),
    getCurrentUser(),
  ]);

  const savedIds = user ? await getWishlistProductIds(user.id) : [];
  const activeCategory = categories.find((item) => item.slug === category);

  const buildHref = (overrides: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const base: Record<string, string | number | undefined> = {
      q,
      category,
      vendor: vendorSlug,
      sort,
      min: raw("min"),
      max: raw("max"),
      deals: dealsOnly ? "1" : undefined,
      page,
      ...overrides,
    };
    Object.entries(base).forEach(([key, value]) => {
      if (value !== undefined && value !== "" && !(key === "sort" && value === "popular") && !(key === "page" && value === 1)) {
        next.set(key, String(value));
      }
    });
    const queryString = next.toString();
    return `/products${queryString ? `?${queryString}` : ""}`;
  };

  const activeFilters = [
    q ? { label: `“${q}”`, key: "q" } : null,
    activeCategory ? { label: activeCategory.name, key: "category" } : null,
    vendorSlug ? { label: "Store filter", key: "vendor" } : null,
    dealsOnly ? { label: "Flash deals", key: "deals" } : null,
    minPrice ? { label: `From ${formatNaira(minPrice)}`, key: "min" } : null,
    maxPrice ? { label: `Up to ${formatNaira(maxPrice)}`, key: "max" } : null,
  ].filter(Boolean) as { label: string; key: string }[];

  return (
    <div className="container-page py-5">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-brand-dark">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand-dark">Products</Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="font-semibold text-ink">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink sm:text-2xl">
            {activeCategory ? activeCategory.name : q ? `Results for “${q}”` : "All products"}
          </h1>
          <p className="text-xs text-slate-500">
            {total.toLocaleString()} product{total === 1 ? "" : "s"} from verified vendors
            {activeCategory ? ` · ${activeCategory.tagline}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:block">
            Sort by
          </span>
          {SORTS.map((option) => (
            <Link
              key={option.value}
              href={buildHref({ sort: option.value, page: 1 })}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                sort === option.value
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 bg-white text-ink-soft hover:border-brand hover:text-brand-dark"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {activeFilters.map((filter) => (
            <Link
              key={filter.key}
              href={buildHref({ [filter.key]: filter.key === "deals" ? undefined : "", page: 1 })}
              className="flex items-center gap-1 rounded-full bg-brand-light px-2.5 py-1 text-[11px] font-semibold text-brand-deep hover:bg-brand/20"
            >
              {filter.label} <X className="h-3 w-3" />
            </Link>
          ))}
          <Link href="/products" className="text-[11px] font-semibold text-slate-500 underline hover:text-ink">
            Clear all
          </Link>
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <details open className="rounded-xl border border-slate-200 bg-white p-3 lg:open">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-ink">
              <span className="flex items-center gap-1.5"><SlidersHorizontal className="h-4 w-4 text-brand" /> Categories</span>
              <span className="text-xs text-slate-400 lg:hidden">tap</span>
            </summary>
            <ul className="mt-2 space-y-0.5">
              <li>
                <Link
                  href={buildHref({ category: "", page: 1 })}
                  className={`flex items-center justify-between rounded-md px-2 py-1.5 text-xs ${!category ? "bg-brand-light font-bold text-brand-deep" : "text-ink-soft hover:bg-slate-50"}`}
                >
                  All categories <span className="text-slate-400">{total}</span>
                </Link>
              </li>
              {categories.map((item) => (
                <li key={item.id}>
                  <Link
                    href={buildHref({ category: item.slug, page: 1 })}
                    className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs ${category === item.slug ? "bg-brand-light font-bold text-brand-deep" : "text-ink-soft hover:bg-slate-50"}`}
                  >
                    <span aria-hidden>{item.icon}</span> {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <Filter className="h-4 w-4 text-brand" /> Price range
            </p>
            <form action="/products" className="mt-2 space-y-2">
              {q && <input type="hidden" name="q" value={q} />}
              {category && <input type="hidden" name="category" value={category} />}
              {sort && <input type="hidden" name="sort" value={sort} />}
              {dealsOnly && <input type="hidden" name="deals" value="1" />}
              <div className="flex items-center gap-1.5">
                <input
                  name="min"
                  type="number"
                  min={0}
                  defaultValue={raw("min") ?? ""}
                  placeholder="Min ₦"
                  className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-brand"
                />
                <span className="text-slate-400">–</span>
                <input
                  name="max"
                  type="number"
                  min={0}
                  defaultValue={raw("max") ?? ""}
                  placeholder="Max ₦"
                  className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-brand"
                />
              </div>
              <button type="submit" className="w-full rounded-md bg-ink px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800">
                Apply filter
              </button>
            </form>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: "Under ₦25k", min: "", max: "25000" },
                { label: "₦25k–₦100k", min: "25000", max: "100000" },
                { label: "Over ₦500k", min: "500000", max: "" },
              ].map((preset) => (
                <Link
                  key={preset.label}
                  href={buildHref({ min: preset.min, max: preset.max, page: 1 })}
                  className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] text-ink-soft hover:border-brand hover:text-brand-dark"
                >
                  {preset.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-sm font-bold text-ink">Stores</p>
            <div className="mt-2 space-y-1">
              {vendorRows.slice(0, 8).map(({ vendor, productCount }) => (
                <Link
                  key={vendor.id}
                  href={buildHref({ vendor: vendor.slug, page: 1 })}
                  className={`flex items-center justify-between rounded-md px-2 py-1.5 text-xs ${vendorSlug === vendor.slug ? "bg-brand-light font-bold text-brand-deep" : "text-ink-soft hover:bg-slate-50"}`}
                >
                  <span className="truncate">{vendor.storeName}</span>
                  <span className="text-slate-400">{productCount}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-ink p-3 text-white">
            <p className="text-xs font-bold">Need it today?</p>
            <p className="mt-1 text-[11px] text-slate-300">
              Filter by store and choose same-day delivery at checkout in Lagos, Abuja and PH.
            </p>
          </div>
        </aside>

        <section>
          {items.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-10 w-10" />}
              title="No products matched your search"
              description="Try a different keyword, remove a filter or browse another category."
              href="/products"
              actionLabel="Reset filters"
            />
          ) : (
            <>
              <ProductGrid products={items} savedIds={savedIds} isLoggedIn={Boolean(user)} />
              <Pagination page={page} pageCount={pageCount} buildHref={(next) => buildHref({ page: next })} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
