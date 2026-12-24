import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Banknote,
  CheckCircle2,
  HelpCircle,
  PackageCheck,
  Rocket,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { getCurrentUser, getCurrentVendor } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STEPS = [
  { icon: Store, title: "1. Create your store", copy: "Sign up, add your store name, location and a short story. Approval usually takes under 24 hours." },
  { icon: PackageCheck, title: "2. List your products", copy: "Add photos, prices, stock and highlights. Unlimited listings, no listing fees, edit anytime." },
  { icon: Rocket, title: "3. Start selling", copy: "Buyers find you through search, category pages and our daily deals. You get notified instantly." },
  { icon: Banknote, title: "4. Get paid weekly", copy: "Track orders in your dashboard. Payouts land in your bank account every Friday." },
];

const FAQS = [
  { q: "How much does it cost to sell?", a: "Opening a store and listing products is free. We charge a flat 6% commission on delivered orders — nothing else." },
  { q: "How do deliveries work?", a: "You can ship with your own courier or use a Daily Ads rider for Lagos, Abuja and Port Harcourt. Buyer pays a delivery fee unless the order qualifies for free shipping." },
  { q: "When do I get paid?", a: "Once an order is marked delivered, the amount (minus commission) is released in the next weekly payout cycle every Friday." },
  { q: "Can I sell from any state?", a: "Yes. Vendors sell from all 36 states and buyers can order nationwide. Just state your shipping origin in the store profile." },
  { q: "What if a buyer returns an item?", a: "Returns are inspected by our team before a refund. You'll be notified to accept the returned item and restock it." },
];

export default async function SellPage() {
  const user = await getCurrentUser();
  const session = user ? await getCurrentVendor() : null;
  const cta = session?.vendor ? "/vendor" : user ? "/vendor/apply" : "/register?next=/vendor/apply";
  const ctaLabel = session?.vendor ? "Go to my vendor dashboard" : user ? "Open your store now" : "Create a seller account";

  return (
    <div>
      <section className="container-page pt-5">
        <div className="grid overflow-hidden rounded-2xl bg-ink lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
            <span className="w-fit rounded-full bg-brand/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
              Sell on Daily Ads Marketplace
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              Reach thousands of buyers who are already shopping.
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-slate-300">
              Daily Ads Marketplace connects verified vendors to buyers in all 36 states. We handle discovery,
              order tracking and buyer trust — you focus on great products.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={cta} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#how" className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
                See how it works
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              {[
                { label: "Active vendors", value: "860+" },
                { label: "Monthly buyers", value: "120k" },
                { label: "Commission", value: "6%" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                  <p className="text-lg font-extrabold text-white">{stat.value}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative min-h-[240px]">
            <img src="/images/vendor-workspace.jpg" alt="Vendor packing orders" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section id="how" className="container-page mt-8">
        <h2 className="text-xl font-extrabold text-ink">How selling works</h2>
        <p className="text-sm text-slate-500">From sign-up to your first payout in four steps.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-deep">
                <step.icon className="h-5 w-5" />
              </span>
              <p className="mt-2 text-sm font-bold text-ink">{step.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-8 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-ink">Why vendors choose Daily Ads</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[
              { icon: Users, title: "High-intent buyers", copy: "Shoppers already searching for what you sell." },
              { icon: BarChart3, title: "Store analytics", copy: "Views, orders and best-sellers in your dashboard." },
              { icon: ShieldCheck, title: "Trust by default", copy: "Verified badge, reviews and buyer protection." },
              { icon: Store, title: "Your own store page", copy: "Branded URL to share on WhatsApp and Instagram." },
            ].map((item) => (
              <div key={item.title} className="flex gap-2.5 rounded-lg bg-slate-50 p-3">
                <item.icon className="h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="text-xs font-bold text-ink">{item.title}</p>
                  <p className="text-[11px] text-slate-600">{item.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div id="fees" className="rounded-xl bg-brand-light p-5">
          <h2 className="text-sm font-bold text-brand-deep">Simple, transparent fees</h2>
          <ul className="mt-2 space-y-2 text-xs text-slate-700">
            <li className="flex items-baseline justify-between gap-2"><span>Store setup</span><span className="font-extrabold text-brand-deep">₦0</span></li>
            <li className="flex items-baseline justify-between gap-2"><span>Product listings</span><span className="font-extrabold text-brand-deep">₦0</span></li>
            <li className="flex items-baseline justify-between gap-2"><span>Commission per delivered order</span><span className="font-extrabold text-brand-deep">6%</span></li>
            <li className="flex items-baseline justify-between gap-2"><span>Payout schedule</span><span className="font-extrabold text-brand-deep">Weekly</span></li>
            <li className="flex items-baseline justify-between gap-2"><span>Listing limits</span><span className="font-extrabold text-brand-deep">Unlimited</span></li>
          </ul>
          <Link href={cta} className="mt-3 block rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-brand-dark">
            Start selling free
          </Link>
        </div>
      </section>

      <section id="faq" className="container-page mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Vendor frequently asked questions</h2>
          <div className="mt-3 space-y-2">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-xl border border-slate-200 bg-white p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-ink">
                  {faq.q}
                  <HelpCircle className="h-4 w-4 shrink-0 text-slate-400 group-open:text-brand" />
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-ink">Vendor requirements</h2>
          <ul className="mt-2 space-y-2">
            {[
              "A registered business or valid ID",
              "Genuine products with clear photos",
              "A bank account in your business name",
              "Ability to ship within 48 hours",
              "Response to buyer messages within 24h",
            ].map((item) => (
              <li key={item} className="flex gap-2 text-xs text-slate-600">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> {item}
              </li>
            ))}
          </ul>
          <Link href={cta} className="mt-3 block rounded-lg border border-brand px-4 py-2.5 text-center text-sm font-bold text-brand-dark hover:bg-brand-light">
            Apply to sell
          </Link>
        </div>
      </section>
    </div>
  );
}
