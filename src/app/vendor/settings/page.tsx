import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { StoreSettingsForm } from "@/components/vendor-forms";
import { getCurrentVendor } from "@/lib/auth";
import { formatDate, STATUS_STYLES } from "@/lib/format";

export const dynamic = "force-dynamic";

const TABS = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/products/new", label: "Add product" },
  { href: "/vendor/orders", label: "Orders" },
  { href: "/vendor/settings", label: "Store settings" },
];

export default async function VendorSettingsPage() {
  const session = await getCurrentVendor();
  if (!session) redirect("/login?next=/vendor/settings");
  if (!session.vendor) redirect("/vendor/apply");
  const { vendor } = session;

  return (
    <DashboardShell title="Store settings" subtitle="Update how buyers see your store" tabs={TABS} active="/vendor/settings">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <StoreSettingsForm
            vendor={{
              storeName: vendor.storeName,
              tagline: vendor.tagline,
              description: vendor.description,
              location: vendor.location,
              phone: vendor.phone,
              bannerUrl: vendor.bannerUrl,
            }}
          />
        </div>
        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Store snapshot</p>
            <p className="mt-2 text-sm font-bold text-ink">{vendor.storeName}</p>
            <p className="text-[11px] text-slate-500">dailyads.ng/vendors/{vendor.slug}</p>
            <dl className="mt-2 space-y-1.5 text-[11px]">
              <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd className={`rounded border px-1.5 font-bold capitalize ${STATUS_STYLES[vendor.status] ?? "bg-slate-50"}`}>{vendor.status}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Rating</dt><dd className="font-bold">{(vendor.ratingScore / 10).toFixed(1)} / 5</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Joined</dt><dd className="font-bold">{formatDate(vendor.createdAt)}</dd></div>
            </dl>
            <Link href={`/vendors/${vendor.slug}`} className="mt-3 flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-ink-soft hover:border-brand">
              <ExternalLink className="h-3.5 w-3.5" /> Preview storefront
            </Link>
          </div>
          <div className="rounded-xl bg-brand-light p-4 text-[11px] leading-relaxed text-slate-700">
            <p className="text-xs font-bold text-brand-deep">Tips for a better store</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>Use a bright banner image at least 1400×500px.</li>
              <li>Keep your phone number current for delivery updates.</li>
              <li>Reply to buyer questions within 24 hours to keep your rating high.</li>
            </ul>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
