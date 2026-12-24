"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, CreditCard, Landmark, Loader2, Lock } from "lucide-react";
import { formatNaira } from "@/lib/format";
import type { CartLine } from "@/lib/cart";

const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

const PAYMENT_OPTIONS = [
  { value: "pay_on_delivery", label: "Pay on delivery", copy: "Pay cash or transfer when your order arrives", icon: Banknote },
  { value: "card", label: "Card payment", copy: "Secure card checkout (demo — no charge)", icon: CreditCard },
  { value: "transfer", label: "Bank transfer", copy: "Get account details right after ordering", icon: Landmark },
];

export function CheckoutForm({
  lines,
  subtotal,
  shippingFee,
  total,
  defaults,
  isLoggedIn,
}: {
  lines: CartLine[];
  subtotal: number;
  shippingFee: number;
  total: number;
  defaults: { name: string; email: string; phone: string };
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState("pay_on_delivery");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      address: String(form.get("address") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      notes: String(form.get("notes") ?? ""),
      paymentMethod,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { orderNumber?: string; error?: string };
      if (!res.ok || !data.orderNumber) throw new Error(data.error ?? "Could not place your order");
      router.push(`/orders/${data.orderNumber}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-3">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">1. Delivery details</h2>
            {!isLoggedIn && (
              <Link href="/login?next=/checkout" className="text-[11px] font-semibold text-brand-dark underline">
                Sign in to autofill
              </Link>
            )}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-ink-soft">
              Full name
              <input name="customerName" required defaultValue={defaults.name} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="text-xs font-semibold text-ink-soft">
              Phone number
              <input name="phone" required defaultValue={defaults.phone} placeholder="+234 800 000 0000" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="text-xs font-semibold text-ink-soft sm:col-span-2">
              Email address
              <input name="email" type="email" required defaultValue={defaults.email} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="text-xs font-semibold text-ink-soft sm:col-span-2">
              Delivery address
              <input name="address" required placeholder="Street number, street name, landmark" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="text-xs font-semibold text-ink-soft">
              City
              <input name="city" required placeholder="Lekki" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
            <label className="text-xs font-semibold text-ink-soft">
              State
              <select name="state" required defaultValue="Lagos" className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-brand">
                <option value="">Select state</option>
                {STATES.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-ink-soft sm:col-span-2">
              Delivery notes (optional)
              <textarea name="notes" rows={2} placeholder="Gate code, preferred delivery time…" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-ink">2. Payment method</h2>
          <div className="mt-3 grid gap-2">
            {PAYMENT_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${paymentMethod === option.value ? "border-brand bg-brand-light" : "border-slate-200 hover:border-slate-300"}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  checked={paymentMethod === option.value}
                  onChange={() => setPaymentMethod(option.value)}
                  className="h-4 w-4 accent-brand"
                />
                <option.icon className="h-5 w-5 text-brand-dark" />
                <span>
                  <span className="block text-xs font-bold text-ink">{option.label}</span>
                  <span className="block text-[11px] text-slate-500">{option.copy}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="h-3.5 w-3.5" /> This is a demo store — no real payment will be taken.
          </p>
        </section>
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-ink">Order summary</h2>
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
            {lines.map((line) => (
              <li key={line.itemId} className="flex gap-2">
                <img src={line.imageUrl} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[11px] font-semibold text-ink">{line.name}</p>
                  <p className="text-[10px] text-slate-500">Qty {line.quantity} · {line.vendorName}</p>
                </div>
                <p className="text-[11px] font-bold text-ink">{formatNaira(line.price * line.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatNaira(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className="font-semibold">{shippingFee === 0 ? "Free" : formatNaira(shippingFee)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold">{formatNaira(total)}</dd></div>
          </dl>
          {error && <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] font-semibold text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Place order · {formatNaira(total)}
          </button>
          <p className="mt-2 text-center text-[10px] leading-relaxed text-slate-500">
            By placing this order you agree to Daily Ads Marketplace&apos;s terms of sale and return policy.
          </p>
        </div>
      </aside>
    </form>
  );
}
