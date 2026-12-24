"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, Heart, Loader2, Plus, ShoppingCart, Zap } from "lucide-react";

type ButtonProps = {
  productId: number;
  stock: number;
  compact?: boolean;
  className?: string;
  label?: string;
};

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) throw new Error(data.error ?? "Something went wrong");
  return data;
}

export function AddToCartButton({ productId, stock, compact, className = "", label }: ButtonProps) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function add() {
    if (stock < 1) return;
    setState("loading");
    try {
      await postJson("/api/cart", { productId, quantity: 1 });
      setState("done");
      router.refresh();
      setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2200);
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={add}
        disabled={state === "loading" || stock < 1}
        aria-label="Add to cart"
        title={stock < 1 ? "Out of stock" : "Add to cart"}
        className={`flex h-9 w-9 items-center justify-center rounded-full border transition disabled:opacity-40 ${state === "done" ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-200 bg-white text-brand hover:bg-brand hover:text-white"} ${className}`}
      >
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : state === "done" ? (
          <Check className="h-4 w-4" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={add}
      disabled={state === "loading" || stock < 1}
      className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        state === "done"
          ? "bg-emerald-600 text-white"
          : "bg-brand text-white hover:bg-brand-dark"
      } ${className}`}
    >
      {state === "loading" ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : state === "done" ? (
        <Check className="h-4 w-4" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      {state === "done" ? "Added to cart" : state === "error" ? "Try again" : stock < 1 ? "Out of stock" : label ?? "Add to cart"}
    </button>
  );
}

export function BuyNowButton({ productId, stock }: { productId: number; stock: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setLoading(true);
    setError("");
    try {
      await postJson("/api/cart", { productId, quantity: 1 });
      router.push("/checkout");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={buy}
        disabled={loading || stock < 1}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4 text-brand" />}
        Buy now
      </button>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function WishlistButton({
  productId,
  saved,
  isLoggedIn,
  compact = false,
}: {
  productId: number;
  saved: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState(saved);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setLoading(true);
    try {
      const data = (await postJson("/api/wishlist", { productId })) as { saved?: boolean };
      setActive(Boolean(data.saved));
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label="Save to wishlist"
        className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${
          active ? "border-rose-200 bg-rose-500 text-white" : "border-slate-200 bg-white/90 text-slate-500 hover:text-rose-500"
        }`}
      >
        <Heart className={`h-4 w-4 ${active ? "fill-current" : ""} ${loading ? "animate-pulse" : ""}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
        active ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-300 bg-white text-ink-soft hover:border-slate-400"
      }`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-current" : ""}`} />
      {active ? "Saved" : "Save to wishlist"}
    </button>
  );
}
