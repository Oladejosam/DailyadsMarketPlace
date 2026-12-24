import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { VendorProductForm } from "@/components/vendor-forms";
import { getCurrentVendor } from "@/lib/auth";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/products/new", label: "Add product" },
  { href: "/vendor/orders", label: "Orders" },
  { href: "/vendor/settings", label: "Store settings" },
];

export default async function NewVendorProductPage() {
  const session = await getCurrentVendor();
  if (!session) redirect("/login?next=/vendor/products/new");
  if (!session.vendor) redirect("/vendor/apply");
  const categories = await listCategories();

  return (
    <DashboardShell
      title="Add a product"
      subtitle="Great photos and honest details sell faster."
      tabs={TABS}
      active="/vendor/products/new"
    >
      {session.vendor.status !== "approved" ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>
            Your store is <strong className="capitalize">{session.vendor.status}</strong> and cannot publish products
            yet. An admin will review your store shortly.{" "}
            <Link href="/vendor" className="font-bold underline">Back to dashboard</Link>
          </p>
        </div>
      ) : (
        <VendorProductForm categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
      )}
    </DashboardShell>
  );
}
