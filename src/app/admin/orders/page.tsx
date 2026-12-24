import Link from "next/link";
import { redirect } from "next/navigation";
import { StatusSelect } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTime, formatNaira, STATUS_STYLES } from "@/lib/format";
import { getAllOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

const STATUS_OPTIONS = ["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => ({
  value: status,
  label: status,
}));

export default async function AdminOrdersPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin/orders");

  const orders = await getAllOrders(100);
  const revenue = orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0);

  return (
    <DashboardShell
      title="Orders"
      subtitle={`${orders.length} orders · ${formatNaira(revenue)} GMV (excl. cancelled)`}
      tabs={TABS}
      active="/admin/orders"
    >
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Order</th>
              <th className="px-3 py-2.5">Customer</th>
              <th className="px-3 py-2.5">Destination</th>
              <th className="px-3 py-2.5">Payment</th>
              <th className="px-3 py-2.5">Total</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-2.5">
                  <Link href={`/orders/${order.orderNumber}`} className="font-bold text-ink hover:text-brand-dark">{order.orderNumber}</Link>
                  <p className="text-[10px] text-slate-500">{formatDateTime(order.createdAt)}</p>
                </td>
                <td className="px-3 py-2.5">
                  <p className="font-medium text-ink">{order.customerName}</p>
                  <p className="text-[10px] text-slate-500">{order.phone}</p>
                </td>
                <td className="px-3 py-2.5 text-slate-600">{order.city}, {order.state}</td>
                <td className="px-3 py-2.5 capitalize text-slate-600">{order.paymentMethod.replaceAll("_", " ")}</td>
                <td className="px-3 py-2.5 font-bold text-ink">{formatNaira(order.total)}</td>
                <td className="px-3 py-2.5">
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[order.status] ?? "bg-slate-50"}`}>{order.status}</span>
                </td>
                <td className="px-3 py-2.5">
                  <StatusSelect
                    current={order.status}
                    id={order.id}
                    idKey="orderId"
                    url="/api/admin"
                    extra={{ action: "order-status" }}
                    options={STATUS_OPTIONS}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
