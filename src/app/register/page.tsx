import { redirect } from "next/navigation";
import { Gift, ShieldCheck, Sparkles } from "lucide-react";
import { RegisterForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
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
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-deep to-[#5c2c02] p-8 text-white lg:flex">
          <div>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest">Join for free</span>
            <h2 className="mt-5 text-2xl font-extrabold leading-tight">One account. Thousands of trusted products.</h2>
            <p className="mt-2 text-sm text-white/80">
              Create your buyer account in seconds and unlock member-only deals across every category.
            </p>
          </div>
          <ul className="space-y-3 text-xs text-white/90">
            <li className="flex items-center gap-2"><Gift className="h-4 w-4" /> Member-only flash deals</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Track orders and returns in one place</li>
            <li className="flex items-center gap-2"><Sparkles className="h-4 w-4" /> Personalised recommendations</li>
          </ul>
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-extrabold text-ink">Create your account</h1>
          <p className="mt-1 text-xs text-slate-500">It takes less than a minute.</p>
          <div className="mt-4">
            <RegisterForm next={next} />
          </div>
        </div>
      </div>
    </div>
  );
}
