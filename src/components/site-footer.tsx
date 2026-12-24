import Link from "next/link";
import { Globe, Mail, MessageCircle, Phone, Send, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { listCategories } from "@/lib/queries";

export async function SiteFooter() {
  const categories = await listCategories();

  return (
    <footer className="mt-14 bg-ink text-slate-300">
      <div className="border-b border-white/10">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Nationwide delivery", copy: "1–3 days to major cities, free over ₦150,000" },
            { icon: ShieldCheck, title: "Buyer protection", copy: "Verified vendors & 7-day easy returns" },
            { icon: ShoppingBag, title: "Pay on delivery", copy: "Inspect before you pay, in 24 cities" },
            { icon: Phone, title: "Real human support", copy: "Mon–Sat, 8am–8pm on WhatsApp & phone" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs text-slate-400">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-white">
              Daily<span className="text-brand">Ads</span> Marketplace
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
            The marketplace that connects verified vendors with buyers across Nigeria. Thousands of
            quality products, honest prices and delivery you can trust — every single day.
          </p>
          <div className="mt-4 flex items-center gap-3 text-slate-400">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><Globe className="h-4 w-4" /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><MessageCircle className="h-4 w-4" /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><Send className="h-4 w-4" /></span>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-white">Shop categories</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.slice(0, 6).map((category) => (
              <li key={category.id}>
                <Link href={`/products?category=${category.slug}`} className="hover:text-brand">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-white">Sell with us</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/sell" className="hover:text-brand">Become a vendor</Link></li>
            <li><Link href="/vendor" className="hover:text-brand">Vendor dashboard</Link></li>
            <li><Link href="/login" className="hover:text-brand">Vendor sign in</Link></li>
            <li><Link href="/sell#fees" className="hover:text-brand">Fees & payouts</Link></li>
            <li><Link href="/vendors" className="hover:text-brand">Browse stores</Link></li>
          </ul>
        </div>

        <div id="help">
          <p className="text-xs font-bold uppercase tracking-wider text-white">Help & support</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/track" className="hover:text-brand">Track your order</Link></li>
            <li><Link href="/account" className="hover:text-brand">Returns & refunds</Link></li>
            <li><Link href="/sell#faq" className="hover:text-brand">Delivery information</Link></li>
            <li><a href="mailto:hello@dailyads.ng" className="flex items-center gap-2 hover:text-brand"><Mail className="h-3.5 w-3.5" /> hello@dailyads.ng</a></li>
            <li><a href="tel:+2348010000000" className="flex items-center gap-2 hover:text-brand"><Phone className="h-3.5 w-3.5" /> +234 801 000 0000</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Daily Ads Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span className="rounded bg-white/10 px-2 py-1 font-semibold text-slate-300">Paystack</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold text-slate-300">Flutterwave</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold text-slate-300">Verve</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold text-slate-300">Visa</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
