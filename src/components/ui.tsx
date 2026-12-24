import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Star } from "lucide-react";
import { formatNaira } from "@/lib/format";

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "See all",
  action,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {action}
        {href && (
          <Link
            href={href}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand hover:text-brand-dark"
          >
            {linkLabel} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function Stars({ score, size = "sm" }: { score: number; size?: "sm" | "md" }) {
  const rounded = Math.round(score / 10);
  const dimension = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className="flex items-center gap-0.5" aria-label={`${(score / 10).toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${dimension} ${value <= rounded ? "fill-brand text-brand" : "fill-slate-200 text-slate-200"}`}
        />
      ))}
    </span>
  );
}

export function PriceTag({
  price,
  comparePrice,
  size = "md",
}: {
  price: number;
  comparePrice?: number | null;
  size?: "sm" | "md" | "lg";
}) {
  const styles = {
    sm: "text-sm font-bold",
    md: "text-lg font-extrabold",
    lg: "text-3xl font-extrabold",
  }[size];
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className={`${styles} text-ink`}>{formatNaira(price)}</span>
      {comparePrice && comparePrice > price && (
        <span className="text-xs text-slate-400 line-through">{formatNaira(comparePrice)}</span>
      )}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  href,
  actionLabel,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      {icon && <span className="text-brand">{icon}</span>}
      <p className="text-base font-bold text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
      {href && actionLabel && (
        <Link href={href} className="mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  buildHref,
}: {
  page: number;
  pageCount: number;
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (value) => value === 1 || value === pageCount || Math.abs(value - page) <= 1,
  );

  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 && (
        <Link href={buildHref(page - 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:border-brand">
          Previous
        </Link>
      )}
      {pages.map((value, index) => (
        <span key={value} className="flex items-center gap-1.5">
          {index > 0 && value - pages[index - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
          <Link
            href={buildHref(value)}
            aria-current={value === page ? "page" : undefined}
            className={`rounded-lg border px-3.5 py-2 text-sm font-semibold ${
              value === page ? "border-brand bg-brand text-white" : "border-slate-200 bg-white text-ink-soft hover:border-brand"
            }`}
          >
            {value}
          </Link>
        </span>
      ))}
      {page < pageCount && (
        <Link href={buildHref(page + 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:border-brand">
          Next
        </Link>
      )}
    </nav>
  );
}

export function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-lg font-extrabold text-ink">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
    </div>
  );
}
