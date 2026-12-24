import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionButton } from "@/components/action-buttons";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { formatNaira } from "@/lib/format";
import { getProductsForAdmin } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default async function AdminProductsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login?next=/admin/products");

  const rows = await getProductsForAdmin();

  return (
    <DashboardShell
      title="Products"
      subtitle={`${rows.length} listings across the marketplace`}
      tabs={TABS}
      active="/admin/products"
    >
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Product</th>
              <th className="px-3 py-2.5">Vendor</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Price</th>
              <th className="px-3 py-2.5">Stock</th>
              <th className="px-3 py-2.5">Sold</th>
              <th className="px-3 py-2.5">Visibility</th>
              <th className="px-3 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(({ product, vendorName, categoryName }) => (
              <tr key={product.id}>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <img src={product.imageUrl} alt="" className="h-8 w-8 rounded object-cover" />
                    <Link href={`/products/${product.slug}`} className="line-clamp-1 max-w-[220px] font-semibold text-ink hover:text-brand-dark">
                      {product.name}
                    </Link>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-slate-600">{vendorName}</td>
                <td className="px-3 py-2.5 text-slate-600">{categoryName}</td>
                <td className="px-3 py-2.5 font-bold text-ink">{formatNaira(product.price)}</td>
                <td className="px-3 py-2.5 font-semibold">{product.stock}</td>
                <td className="px-3 py-2.5 text-slate-600">{product.sold}</td>
                <td className="px-3 py-2.5">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${product.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {product.isActive ? "Live" : "Hidden"}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <ActionButton
                      url="/api/admin"
                      payload={{ action: "product-active", productId: product.id, isActive: !product.isActive }}
                      label={product.isActive ? "Hide" : "Publish"}
                      variant="muted"
                    />
                    <ActionButton
                      url="/api/admin"
                      payload={{ action: "product-delete", productId: product.id }}
                      label="Delete"
                      variant="danger"
                      confirmText={`Permanently delete ${product.name}?`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
