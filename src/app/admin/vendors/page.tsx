import Link from "next/link";
import { redirect } from "next/navigation";
import { ChoiceActions } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, STATUS_STYLES } from "@/lib/format";
import { getVendors } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default async function AdminVendorsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin/vendors");

  const vendorRows = await getVendors({});
  const pending = vendorRows.filter(({ vendor }) => vendor.status === "pending").length;

  return (
    <DashboardShell
      title="Vendors"
      subtitle={`${vendorRows.length} stores · ${pending} awaiting approval`}
      tabs={TABS}
      active="/admin/vendors"
    >
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Store</th>
              <th className="px-3 py-2.5">Location</th>
              <th className="px-3 py-2.5">Products</th>
              <th className="px-3 py-2.5">Rating</th>
              <th className="px-3 py-2.5">Joined</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendorRows.map(({ vendor, productCount }) => (
              <tr key={vendor.id}>
                <td className="px-3 py-2.5">
                  <Link href={`/vendors/${vendor.slug}`} className="font-bold text-ink hover:text-brand-dark">{vendor.storeName}</Link>
                  <p className="text-[10px] text-slate-500">/{vendor.slug}</p>
                </td>
                <td className="px-3 py-2.5 text-slate-600">{vendor.location}</td>
                <td className="px-3 py-2.5 font-semibold">{productCount}</td>
                <td className="px-3 py-2.5 font-semibold">{(vendor.ratingScore / 10).toFixed(1)}</td>
                <td className="px-3 py-2.5 text-slate-600">{formatDate(vendor.createdAt)}</td>
                <td className="px-3 py-2.5">
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[vendor.status] ?? "bg-slate-50"}`}>{vendor.status}</span>
                </td>
                <td className="px-3 py-2.5">
                  <ChoiceActions
                    options={[
                      { label: "Approve", url: "/api/admin", payload: { action: "vendor-status", vendorId: vendor.id, status: "approved" }, variant: "success" },
                      { label: "Suspend", url: "/api/admin", payload: { action: "vendor-status", vendorId: vendor.id, status: "suspended" }, variant: "danger" },
                      { label: "Pending", url: "/api/admin", payload: { action: "vendor-status", vendorId: vendor.id, status: "pending" }, variant: "muted" },
                    ]}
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
