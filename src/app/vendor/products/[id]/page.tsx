import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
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

export default async function EditVendorProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentVendor();
  if (!session) redirect("/login?next=/vendor");
  if (!session.vendor) redirect("/vendor/apply");

  const { id } = await params;
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.id, Number(id)), eq(products.vendorId, session.vendor.id)))
    .limit(1);
  const product = rows[0];
  if (!product) notFound();

  const categories = await listCategories();

  return (
    <DashboardShell
      title="Edit product"
      subtitle={product.name}
      tabs={TABS}
      active="/vendor"
    >
      <VendorProductForm
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
        product={{
          id: product.id,
          name: product.name,
          brand: product.brand,
          categoryId: product.categoryId,
          price: product.price,
          comparePrice: product.comparePrice,
          stock: product.stock,
          imageUrl: product.imageUrl,
          gallery: product.gallery ?? [],
          highlights: product.highlights ?? [],
          description: product.description,
          isDeal: product.isDeal,
          isActive: product.isActive,
        }}
      />
    </DashboardShell>
  );
}
