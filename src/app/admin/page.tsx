import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, Package, ShoppingBag, Store, Users, Wallet } from "lucide-react";
import { ChoiceActions } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { formatDate, formatNaira, STATUS_STYLES } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";
import { getAdminStats, getAllOrders, getVendors } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const ADMIN_TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin");

  const [stats, vendorRows, orders] = await Promise.all([
    getAdminStats(),
    getVendors({}),
    getAllOrders(6),
  ]);
  const pendingVendors = vendorRows.filter(({ vendor }) => vendor.status !== "approved");

  return (
    <DashboardShell
      title="Admin control room"
      subtitle={`Marketplace operations · signed in as ${user.email}`}
      tabs={ADMIN_TABS}
      active="/admin"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { icon: Wallet, label: "Gross merchandise value", value: formatNaira(stats.revenue) },
          { icon: ShoppingBag, label: "Orders", value: String(stats.orders) },
          { icon: Store, label: "Vendors", value: String(stats.vendors) },
          { icon: Package, label: "Products", value: String(stats.products) },
          { icon: Users, label: "Registered users", value: String(stats.users) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <stat.icon className="h-5 w-5 text-brand" />
            <p className="mt-2 text-base font-extrabold text-ink">{stat.value}</p>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-ink">Vendor approvals</p>
            <Link href="/admin/vendors" className="text-[11px] font-bold text-brand-dark">Manage all</Link>
          </div>
          {pendingVendors.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-slate-500">All stores are approved. 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingVendors.slice(0, 4).map(({ vendor, productCount }) => (
                <li key={vendor.id} className="flex flex-wrap items-center gap-2 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-xs font-bold text-ink">
                      {vendor.storeName} <BadgeCheck className="h-3 w-3 text-sky-500" />
                    </p>
                    <p className="text-[10px] text-slate-500">{vendor.location} · {productCount} products · joined {formatDate(vendor.createdAt)}</p>
                  </div>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[vendor.status] ?? "bg-slate-50"}`}>{vendor.status}</span>
                  <ChoiceActions
                    options={[
                      { label: "Approve", url: "/api/admin", payload: { action: "vendor-status", vendorId: vendor.id, status: "approved" }, variant: "success" },
                      { label: "Suspend", url: "/api/admin", payload: { action: "vendor-status", vendorId: vendor.id, status: "suspended" }, variant: "danger" },
                    ]}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-ink">Latest orders</p>
            <Link href="/admin/orders" className="text-[11px] font-bold text-brand-dark">All orders</Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-slate-500">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {orders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-2 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/orders/${order.orderNumber}`} className="text-xs font-bold text-ink hover:text-brand-dark">{order.orderNumber}</Link>
                    <p className="text-[10px] text-slate-500">{order.customerName} · {order.city}, {order.state} · {formatDate(order.createdAt)}</p>
                  </div>
                  <span className="text-xs font-bold text-ink">{formatNaira(order.total)}</span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[order.status] ?? "bg-slate-50"}`}>{order.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-3 grid gap-3 sm:grid-cols-3">
        {[
          { href: "/admin/vendors", title: "Verify vendors", copy: "Approve, suspend and review store applications." },
          { href: "/admin/products", title: "Moderate products", copy: "Hide or remove listings that break policy." },
          { href: "/admin/orders", title: "Fulfil orders", copy: "Move orders through delivery stages." },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-xl border border-slate-200 bg-white p-4 hover:border-brand">
            <p className="text-sm font-bold text-ink">{item.title}</p>
            <p className="mt-1 text-[11px] text-slate-500">{item.copy}</p>
          </Link>
        ))}
      </section>
    </DashboardShell>
  );
}
