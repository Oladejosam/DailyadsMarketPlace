import Link from "next/link";
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { listCategories } from "@/lib/queries";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export async function SiteHeader() {
  const [user, cartCount, categories] = await Promise.all([
    getCurrentUser(),
    getCartCount(),
    listCategories(),
  ]);

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      <div className="bg-ink text-white">
        <div className="container-page flex h-9 items-center justify-between text-[11px] sm:text-xs">
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1 text-white/70 sm:flex">
              <MapPin className="h-3 w-3 text-brand" /> Deliver to all 36 states
            </span>
            <span className="flex items-center gap-1 text-white/70">
              <Package className="h-3 w-3 text-brand" /> Free delivery over ₦150,000
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/track" className="hidden text-white/80 hover:text-brand sm:inline">
              Track order
            </Link>
            <Link href="/sell" className="hidden text-white/80 hover:text-brand sm:inline">
              Sell on Daily Ads
            </Link>
            <Link href="/#help" className="text-white/80 hover:text-brand">
              Help
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="container-page flex flex-wrap items-center gap-3 py-3 lg:flex-nowrap lg:gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-md shadow-brand/30">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-ink">
                Daily<span className="text-brand">Ads</span>
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.28em] text-ink-soft">
                Marketplace
              </span>
            </span>
          </Link>

          <form action="/products" className="order-3 flex w-full items-center overflow-hidden rounded-lg border border-slate-300 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 lg:order-none lg:flex-1">
            <label htmlFor="site-search-input" className="sr-only">
              Search products
            </label>
            <input
              id="site-search-input"
              name="q"
              placeholder="Search products, brands and stores…"
              className="min-w-0 flex-1 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-slate-400"
            />
            <select
              name="category"
              aria-label="Category"
              className="hidden max-w-[150px] border-l border-slate-200 bg-slate-50 px-2 py-2.5 text-xs text-ink-soft outline-none md:block"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="flex items-center gap-2 bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            {user ? (
              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand-deep">
                    {initials(user.name)}
                  </span>
                  <span className="hidden flex-col leading-tight sm:flex">
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">Account</span>
                    <span className="max-w-[92px] truncate text-xs font-semibold">{user.name.split(" ")[0]}</span>
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
                </summary>
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link href="/account" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                    <User className="h-4 w-4 text-slate-400" /> My account
                  </Link>
                  <Link href="/account#orders" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                    <Package className="h-4 w-4 text-slate-400" /> My orders
                  </Link>
                  <Link href="/account#wishlist" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                    <Heart className="h-4 w-4 text-slate-400" /> Wishlist
                  </Link>
                  {user.role === "vendor" && (
                    <Link href="/vendor" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                      <Store className="h-4 w-4 text-slate-400" /> Vendor dashboard
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link href="/admin" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
                      <Store className="h-4 w-4 text-slate-400" /> Admin dashboard
                    </Link>
                  )}
                  <a
                    href="/api/auth/logout"
                    className="flex items-center gap-2 border-t border-slate-100 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    Sign out
                  </a>
                </div>
              </details>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-2.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50 sm:text-sm"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="hidden rounded-lg border border-brand px-3 py-2 text-xs font-semibold text-brand hover:bg-brand-light sm:block sm:text-sm"
                >
                  Register
                </Link>
              </div>
            )}

            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
            >
              <span className="relative">
                <ShoppingCart className="h-6 w-6 text-ink" />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </span>
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-[10px] uppercase tracking-wide text-slate-500">Cart</span>
                <span className="text-xs font-semibold">{cartCount} item{cartCount === 1 ? "" : "s"}</span>
              </span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="border-b border-slate-200 bg-white">
        <div className="container-page flex items-center gap-1 overflow-x-auto py-2 no-scrollbar">
          <Link
            href="/products"
            className="flex shrink-0 items-center gap-2 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-white"
          >
            <Menu className="h-4 w-4" /> All categories
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium text-ink-soft transition hover:bg-brand-light hover:text-brand-deep"
            >
              <span aria-hidden>{category.icon}</span>
              {category.name}
            </Link>
          ))}
          <Link
            href="/products?deals=1"
            className="ml-auto hidden shrink-0 items-center gap-1 rounded-md bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 lg:flex"
          >
            🔥 Flash deals
          </Link>
        </div>
      </nav>
    </header>
  );
}
