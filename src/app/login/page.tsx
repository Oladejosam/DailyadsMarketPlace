import Link from "next/link";
import { BadgeCheck, ShieldCheck, Truck } from "lucide-react";
import { LoginForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = raw && raw.startsWith("/") ? raw : "";
  const user = await getCurrentUser();
  if (user) redirect(next || "/account");

  return (
    <div className="container-page py-8">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-ink p-8 text-white lg:flex">
          <div>
            <span className="text-lg font-extrabold">Daily<span className="text-brand">Ads</span> Marketplace</span>
            <h2 className="mt-6 text-2xl font-extrabold leading-tight">Welcome back to smarter shopping.</h2>
            <p className="mt-2 text-sm text-slate-300">
              Sign in to track orders, save favourites and shop faster with saved delivery details.
            </p>
          </div>
          <ul className="space-y-3 text-xs text-slate-300">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand" /> Buyer protection on every order</li>
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand" /> Live delivery updates</li>
            <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-brand" /> Verified vendors only</li>
          </ul>
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-extrabold text-ink">Sign in</h1>
          <p className="mt-1 text-xs text-slate-500">Use your Daily Ads Marketplace account.</p>
          <div className="mt-4">
            <LoginForm next={next} />
          </div>

          <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-[11px] text-slate-600">
            <p className="font-bold text-ink">Demo accounts</p>
            <ul className="mt-1 space-y-0.5">
              <li>Buyer — <span className="font-mono">buyer@dailyads.ng</span> / <span className="font-mono">password123</span></li>
              <li>Vendor — <span className="font-mono">technova@dailyads.ng</span> / <span className="font-mono">vendor1234</span></li>
              <li>Admin — <span className="font-mono">admin@dailyads.ng</span> / <span className="font-mono">admin1234</span></li>
            </ul>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Selling on Daily Ads?{" "}
            <Link href="/vendor/apply" className="font-semibold text-brand-dark underline">Open a store</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
