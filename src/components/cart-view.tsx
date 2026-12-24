"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import type { CartLine } from "@/lib/cart";
import { formatNaira } from "@/lib/format";

export function CartView({
  lines,
  subtotal,
  shippingFee,
  total,
  freeShippingRemaining,
  isLoggedIn,
}: {
  lines: CartLine[];
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function update(itemId: number, quantity: number) {
    setPendingId(itemId);
    setError("");
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Could not update cart");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update cart");
    } finally {
      setPendingId(null);
    }
  }

  async function remove(itemId: number) {
    setPendingId(itemId);
    try {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  async function clear() {
    setPendingId(-1);
    try {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clear: true }),
      });
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  const progress = Math.min(100, Math.round((subtotal / (subtotal + freeShippingRemaining || 1)) * 100));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="space-y-2">
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-sm font-bold text-ink">{lines.length} item{lines.length === 1 ? "" : "s"} in your cart</p>
          <button
            type="button"
            onClick={clear}
            disabled={pendingId === -1}
            className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50"
          >
            {pendingId === -1 ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Clear cart
          </button>
        </div>

        {lines.map((line) => {
          const busy = pendingId === line.itemId;
          return (
            <div key={line.itemId} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <Link href={`/products/${line.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                <img src={line.imageUrl} alt={line.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/products/${line.slug}`} className="line-clamp-2 text-sm font-semibold text-ink hover:text-brand-dark">
                  {line.name}
                </Link>
                <Link href={`/vendors/${line.vendorSlug}`} className="mt-0.5 text-[11px] text-slate-500 hover:text-brand-dark">
                  Sold by {line.vendorName}
                </Link>
                <p className="mt-1 text-sm font-extrabold text-ink">{formatNaira(line.price)}</p>
                {line.stock < 5 && (
                  <p className="text-[10px] font-semibold text-amber-600">Only {line.stock} left in stock</p>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => update(line.itemId, line.quantity - 1)}
                      disabled={busy}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="flex h-8 w-9 items-center justify-center border-x border-slate-200 text-xs font-bold">
                      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => update(line.itemId, line.quantity + 1)}
                      disabled={busy || line.quantity >= line.stock}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.itemId)}
                    disabled={busy}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
              <div className="hidden w-20 text-right text-sm font-bold text-ink sm:block">
                {formatNaira(line.price * line.quantity)}
              </div>
            </div>
          );
        })}
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-ink">Order summary</h2>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold text-ink">{formatNaira(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className="font-semibold text-ink">{shippingFee === 0 ? "Free" : formatNaira(shippingFee)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base"><dt className="font-bold text-ink">Total</dt><dd className="font-extrabold text-ink">{formatNaira(total)}</dd></div>
          </dl>

          <div className="mt-3 rounded-lg bg-brand-light p-2.5">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-brand-deep">
              <Truck className="h-3.5 w-3.5" />
              {freeShippingRemaining > 0
                ? `Add ${formatNaira(freeShippingRemaining)} for free delivery`
                : "You've unlocked free delivery 🎉"}
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <Link
            href="/checkout"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark"
          >
            <ShoppingBag className="h-4 w-4" /> Proceed to checkout
          </Link>
          {!isLoggedIn && (
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Checking out as guest, or{" "}
              <Link href="/login?next=/checkout" className="font-semibold text-brand-dark underline">sign in</Link> for faster checkout.
            </p>
          )}
          <Link href="/products" className="mt-2 block text-center text-[11px] font-semibold text-slate-500 hover:text-ink">
            Continue shopping
          </Link>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Buyer protection included. Your payment is held until delivery is confirmed.
        </div>
      </aside>
    </div>
  );
}
