import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowUpRight, Boxes, ExternalLink, Package, Plus, ShoppingBag, Wallet } from "lucide-react";
import { ActionButton, StatusSelect } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { formatDate, formatNaira, STATUS_STYLES } from "@/lib/format";
import { getCurrentVendor } from "@/lib/auth";
import { getVendorOrders, getVendorProducts, getVendorStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/products/new", label: "Add product" },
  { href: "/vendor/orders", label: "Orders" },
  { href: "/vendor/settings", label: "Store settings" },
];

const STATUS_OPTIONS = ["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => ({
  value: status,
  label: status,
}));

export default async function VendorDashboardPage() {
  const session = await getCurrentVendor();
  if (!session) redirect("/login?next=/vendor");
  if (!session.vendor) redirect("/vendor/apply");
  const { vendor, user } = session;

  const [stats, productRows, orderRows] = await Promise.all([
    getVendorStats(vendor.id),
    getVendorProducts(vendor.id),
    getVendorOrders(vendor.id),
  ]);

  const pendingOrders = orderRows.filter((row) => row.item.status === "pending").length;
  const lowStock = productRows.filter((row) => row.product.stock < 6);

  return (
    <DashboardShell
      title={vendor.storeName}
      subtitle={`Vendor dashboard · ${user.email}`}
      tabs={TABS}
      active="/vendor"
      action={
        <div className="flex gap-2">
          <Link
            href={`/vendors/${vendor.slug}`}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-ink-soft hover:border-brand"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View store
          </Link>
          <Link
            href="/vendor/products/new"
            className="flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-dark"
          >
            <Plus className="h-3.5 w-3.5" /> Add product
          </Link>
        </div>
      }
    >
      {vendor.status !== "approved" && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>
            Your store is <strong className="capitalize">{vendor.status}</strong>. You can browse the dashboard but
            product publishing is paused until an admin approves your application.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Wallet, label: "Revenue (excl. cancelled)", value: formatNaira(stats.revenue) },
          { icon: ShoppingBag, label: "Orders received", value: String(stats.orders) },
          { icon: Boxes, label: "Products listed", value: String(stats.products) },
          { icon: Package, label: "Units sold", value: String(stats.units) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <stat.icon className="h-5 w-5 text-brand" />
            <p className="mt-2 text-lg font-extrabold text-ink">{stat.value}</p>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Action needed</p>
          <ul className="mt-2 space-y-2 text-xs text-slate-600">
            <li className="flex items-center justify-between">
              <span>Pending orders</span>
              <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">{pendingOrders}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Low stock products</span>
              <span className="rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-700">{lowStock.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Store status</span>
              <span className={`rounded border px-2 py-0.5 font-bold capitalize ${STATUS_STYLES[vendor.status] ?? "bg-slate-50"}`}>{vendor.status}</span>
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Recent orders</p>
          {orderRows.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No orders yet — share your store link to get your first sale.</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {orderRows.slice(0, 4).map(({ item, order }) => (
                <li key={item.id} className="flex flex-wrap items-center gap-2 py-2">
                  <img src={item.imageUrl} alt="" className="h-8 w-8 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-semibold text-ink">{item.name}</p>
                    <p className="text-[10px] text-slate-500">{order.orderNumber} · {order.customerName} · {formatDate(order.createdAt)}</p>
                  </div>
                  <span className="text-xs font-bold text-ink">{formatNaira(item.unitPrice * item.quantity)}</span>
                  <StatusSelect
                    current={item.status}
                    id={item.id}
                    idKey="orderItemId"
                    url="/api/vendor/orders"
                    method="PATCH"
                    options={STATUS_OPTIONS}
                  />
                </li>
              ))}
            </ul>
          )}
          <Link href="/vendor/orders" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-dark">
            Manage all orders <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <section className="mt-4 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-bold text-ink">Your products ({productRows.length})</p>
          <Link href="/vendor/products/new" className="text-[11px] font-bold text-brand-dark">+ Add product</Link>
        </div>
        {productRows.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500">No products yet. Add your first listing to start selling.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {productRows.map(({ product, categoryName }) => (
              <div key={product.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <img src={product.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${product.slug}`} className="line-clamp-1 text-xs font-semibold text-ink hover:text-brand-dark">
                    {product.name}
                  </Link>
                  <p className="text-[10px] text-slate-500">{categoryName} · {product.sold} sold · {product.reviewCount} reviews</p>
                </div>
                <span className="text-xs font-bold text-ink">{formatNaira(product.price)}</span>
                <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${product.stock > 5 ? "bg-emerald-50 text-emerald-700" : product.stock > 0 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                  {product.stock} in stock
                </span>
                <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${product.isActive ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-600"}`}>
                  {product.isActive ? "Live" : "Hidden"}
                </span>
                <div className="flex items-center gap-1.5">
                  <Link href={`/vendor/products/${product.id}`} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-ink-soft hover:border-brand">
                    Edit
                  </Link>
                  <ActionButton
                    url={`/api/vendor/products/${product.id}`}
                    method="DELETE"
                    payload={{}}
                    label="Delete"
                    variant="danger"
                    confirmText={`Delete ${product.name}? This cannot be undone.`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
