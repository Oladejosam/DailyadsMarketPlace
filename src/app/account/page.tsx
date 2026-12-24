import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, LogOut, Package, Store, Wallet } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { EmptyState, SectionHeading } from "@/components/ui";
import { getCurrentUser, getCurrentVendor } from "@/lib/auth";
import { formatDate, formatNaira, STATUS_STYLES } from "@/lib/format";
import { getUserOrders, getWishlist, getWishlistProductIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const [ordersList, wishlist, session] = await Promise.all([
    getUserOrders(user.id),
    getWishlist(user.id),
    getCurrentVendor(),
  ]);
  const savedIds = await getWishlistProductIds(user.id);
  const spend = ordersList
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="container-page py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-lg font-extrabold text-brand-deep">
            {user.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-ink sm:text-xl">{user.name}</h1>
            <p className="text-xs text-slate-500">{user.email} · {user.phone ?? "No phone saved"}</p>
            <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
              {user.role} account
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {session?.vendor ? (
            <Link href="/vendor" className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
              <Store className="h-4 w-4" /> Vendor dashboard
            </Link>
          ) : (
            <Link href="/vendor/apply" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark">
              <Store className="h-4 w-4" /> Start selling
            </Link>
          )}
          <a href="/api/auth/logout" className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">
            <LogOut className="h-4 w-4" /> Sign out
          </a>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Package, label: "Orders placed", value: String(ordersList.length), href: "#orders" },
          { icon: Heart, label: "Saved items", value: String(wishlist.length), href: "#wishlist" },
          { icon: Wallet, label: "Lifetime spend", value: formatNaira(spend), href: "#orders" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-brand">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-deep">
              <stat.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-ink">{stat.value}</p>
              <p className="text-[11px] uppercase tracking-wide text-slate-500">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <section id="orders" className="mt-8 scroll-mt-40">
        <SectionHeading title="My orders" subtitle="Track deliveries and reorder in a click" href="/track" linkLabel="Track order" />
        {ordersList.length === 0 ? (
          <EmptyState
            icon={<Package className="h-10 w-10" />}
            title="No orders yet"
            description="Your orders will appear here once you check out."
            href="/products"
            actionLabel="Start shopping"
          />
        ) : (
          <div className="space-y-2">
            {ordersList.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">{order.orderNumber}</p>
                  <p className="text-[11px] text-slate-500">
                    Placed {formatDate(order.createdAt)} · Deliver to {order.city}, {order.state}
                  </p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${STATUS_STYLES[order.status] ?? "bg-slate-50"}`}>
                  {order.status}
                </span>
                <p className="w-24 text-right text-sm font-extrabold text-ink">{formatNaira(order.total)}</p>
                <Link
                  href={`/orders/${order.orderNumber}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand hover:text-brand-dark"
                >
                  View details
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="wishlist" className="mt-8 scroll-mt-40">
        <SectionHeading title="My wishlist" subtitle="Items you saved for later" href="/products" linkLabel="Find more" />
        {wishlist.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-10 w-10" />}
            title="Nothing saved yet"
            description="Tap the heart on any product to keep it here."
            href="/products"
            actionLabel="Browse products"
          />
        ) : (
          <ProductGrid products={wishlist} savedIds={savedIds} isLoggedIn />
        )}
      </section>
    </div>
  );
}
