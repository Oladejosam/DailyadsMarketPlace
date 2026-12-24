import Link from "next/link";
import type { ReactNode } from "react";

export function DashboardShell({
  title,
  subtitle,
  tabs,
  active,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  tabs: { href: string; label: string }[];
  active: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="container-page py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink sm:text-2xl">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
        </div>
        {action}
      </div>
      <nav className="mt-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 no-scrollbar">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition ${
              active === tab.href ? "bg-ink text-white" : "text-ink-soft hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-4">{children}</div>
    </div>
  );
}
