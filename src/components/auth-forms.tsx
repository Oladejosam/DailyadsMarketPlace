"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

function useAuthSubmit(next: string) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(payload: Record<string, string>, fallback: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; role?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error ?? "Something went wrong");
      const destination =
        next ||
        (data.role === "admin" ? "/admin" : data.role === "vendor" ? "/vendor" : fallback);
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return { loading, error, submit };
}

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const labelClass = "block text-xs font-semibold text-ink-soft";

export function LoginForm({ next = "" }: { next?: string }) {
  const { loading, error, submit } = useAuthSubmit(next);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit(
      {
        action: "login",
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      },
      "/account",
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className={labelClass}>
        Email address
        <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
      </label>
      <label className={labelClass}>
        Password
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} placeholder="••••••••" />
      </label>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
      </button>
      <p className="text-center text-xs text-slate-500">
        New to Daily Ads?{" "}
        <Link href="/register" className="font-semibold text-brand-dark underline">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next = "" }: { next?: string }) {
  const { loading, error, submit } = useAuthSubmit(next);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit(
      {
        action: "register",
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        password: String(form.get("password") ?? ""),
      },
      "/account",
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className={labelClass}>
        Full name
        <input name="name" required className={inputClass} placeholder="Ada Okafor" autoComplete="name" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Email address
          <input name="email" type="email" required className={inputClass} placeholder="you@example.com" autoComplete="email" />
        </label>
        <label className={labelClass}>
          Phone number
          <input name="phone" className={inputClass} placeholder="+234 800 000 0000" autoComplete="tel" />
        </label>
      </div>
      <label className={labelClass}>
        Password
        <input name="password" type="password" required minLength={6} className={inputClass} placeholder="At least 6 characters" autoComplete="new-password" />
      </label>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create account
      </button>
      <p className="text-center text-xs text-slate-500">
        Already shopping with us?{" "}
        <Link href="/login" className="font-semibold text-brand-dark underline">Sign in</Link>
      </p>
      <p className="text-center text-[11px] text-slate-400">
        Want to sell? <Link href="/vendor/apply" className="font-semibold text-brand-dark underline">Open a vendor store</Link>
      </p>
    </form>
  );
}
