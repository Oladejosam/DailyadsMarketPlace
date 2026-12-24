import { redirect } from "next/navigation";
import { StatusSelect } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState } from "@/components/ui";
import { formatDateTime, formatNaira, STATUS_STYLES } from "@/lib/format";
import { getCurrentVendor } from "@/lib/auth";
import { getVendorOrders } from "@/lib/queries";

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

export default async function VendorOrdersPage() {
  const session = await getCurrentVendor();
  if (!session) redirect("/login?next=/vendor/orders");
  if (!session.vendor) redirect("/vendor/apply");

  const orderRows = await getVendorOrders(session.vendor.id);
  const revenue = orderRows
    .filter((row) => row.item.status !== "cancelled")
    .reduce((sum, row) => sum + row.item.unitPrice * row.item.quantity, 0);

  return (
    <DashboardShell
      title="Orders"
      subtitle={`${orderRows.length} order lines · ${formatNaira(revenue)} earned (excl. cancelled)`}
      tabs={TABS}
      active="/vendor/orders"
    >
      {orderRows.length === 0 ? (
        <EmptyState title="No orders yet" description="When buyers order your products they'll show up here with delivery details." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Order</th>
                <th className="px-3 py-2.5">Product</th>
                <th className="px-3 py-2.5">Buyer</th>
                <th className="px-3 py-2.5">Qty</th>
                <th className="px-3 py-2.5">Amount</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orderRows.map(({ item, order }) => (
                <tr key={item.id} className="align-middle">
                  <td className="px-3 py-2.5">
                    <p className="font-bold text-ink">{order.orderNumber}</p>
                    <p className="text-[10px] text-slate-500">{formatDateTime(order.createdAt)}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <img src={item.imageUrl} alt="" className="h-8 w-8 rounded object-cover" />
                      <p className="line-clamp-1 max-w-[180px] font-medium text-ink">{item.name}</p>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium text-ink">{order.customerName}</p>
                    <p className="text-[10px] text-slate-500">{order.city}, {order.state}</p>
                  </td>
                  <td className="px-3 py-2.5 font-semibold">{item.quantity}</td>
                  <td className="px-3 py-2.5 font-bold text-ink">{formatNaira(item.unitPrice * item.quantity)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[item.status] ?? "bg-slate-50"}`}>
                        {item.status}
                      </span>
                      <StatusSelect
                        current={item.status}
                        id={item.id}
                        idKey="orderItemId"
                        url="/api/vendor/orders"
                        method="PATCH"
                        options={STATUS_OPTIONS}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
