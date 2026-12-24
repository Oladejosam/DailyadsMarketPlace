import Link from "next/link";
import { Compass, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand-deep">
        <Compass className="h-8 w-8" />
      </span>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-brand">404 — page not found</p>
      <h1 className="mt-2 max-w-md text-2xl font-extrabold text-ink sm:text-3xl">
        This aisle doesn&apos;t exist, but the marketplace does.
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The product or page you&apos;re looking for may have been moved, sold out or renamed. Let&apos;s get you
        back to shopping.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/products" className="flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">
          <ShoppingBag className="h-4 w-4" /> Browse products
        </Link>
        <Link href="/" className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-ink-soft hover:border-brand">
          Back to homepage
        </Link>
        <Link href="/track" className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-ink-soft hover:border-brand">
          Track an order
        </Link>
      </div>
    </div>
  );
}
