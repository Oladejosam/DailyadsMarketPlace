import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, BarChart3, Banknote, CheckCircle2, Store } from "lucide-react";
import { StoreApplyForm } from "@/components/vendor-forms";
import { getCurrentUser, getCurrentVendor } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function VendorApplyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/vendor/apply");
  const session = await getCurrentVendor();
  if (session?.vendor) redirect("/vendor");

  return (
    <div className="container-page py-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-deep">
            <Store className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-xl font-extrabold text-ink">Open your vendor store</h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as <strong>{user.email}</strong>. Tell us about your business — you can start listing
            products as soon as our team approves your store.
          </p>
          <div className="mt-4">
            <StoreApplyForm defaultName={`${user.name.split(" ")[0]}'s Store`} />
          </div>
        </div>

        <aside className="space-y-3">
          <div className="rounded-xl bg-ink p-5 text-white">
            <p className="text-sm font-bold">What you get</p>
            <ul className="mt-2 space-y-2 text-xs text-slate-300">
              <li className="flex gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-brand" /> A verified store page with your own URL</li>
              <li className="flex gap-2"><BarChart3 className="h-4 w-4 shrink-0 text-brand" /> Sales, product and order analytics</li>
              <li className="flex gap-2"><Banknote className="h-4 w-4 shrink-0 text-brand" /> Weekly bank payouts, 6% commission</li>
              <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-brand" /> Buyer protection handled by us</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold text-ink">Already have a store?</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Sign in with the account you used to register your store, then open the vendor dashboard.
            </p>
            <Link href="/vendor" className="mt-2 inline-block text-[11px] font-bold text-brand-dark underline">
              Go to vendor dashboard
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
