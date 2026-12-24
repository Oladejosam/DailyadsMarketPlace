"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Trash2, X } from "lucide-react";

export function ActionButton({
  url,
  method = "POST",
  payload,
  label,
  confirmText,
  variant = "primary",
}: {
  url: string;
  method?: "POST" | "PATCH" | "DELETE";
  payload: Record<string, unknown>;
  label: string;
  confirmText?: string;
  variant?: "primary" | "danger" | "success" | "muted";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function run() {
    if (confirmText && !window.confirm(confirmText)) return;
    setLoading(true);
    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setDone(true);
      router.refresh();
      setTimeout(() => setDone(false), 1600);
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    primary: "bg-ink text-white hover:bg-slate-800",
    danger: "border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    muted: "border border-slate-200 bg-white text-ink-soft hover:border-slate-300",
  }[variant];

  return (
    <button
      type="button"
      onClick={run}
      disabled={loading}
      className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition disabled:opacity-60 ${styles}`}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : done ? <Check className="h-3.5 w-3.5" /> : variant === "danger" ? <Trash2 className="h-3.5 w-3.5" /> : null}
      {done ? "Done" : label}
    </button>
  );
}

export function StatusSelect({
  current,
  id,
  idKey,
  url,
  method = "POST",
  extra = {},
  options,
}: {
  current: string;
  id: number;
  idKey: string;
  url: string;
  method?: "POST" | "PATCH";
  extra?: Record<string, unknown>;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [loading, setLoading] = useState(false);

  async function change(next: string) {
    setValue(next);
    setLoading(true);
    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...extra, [idKey]: id, status: next }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="relative inline-flex items-center gap-1">
      <select
        value={value}
        disabled={loading}
        onChange={(event) => change(event.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold capitalize text-ink outline-none focus:border-brand"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {loading && <Loader2 className="h-3 w-3 animate-spin text-slate-400" />}
    </span>
  );
}

export function ChoiceActions({
  options,
}: {
  options: { label: string; url: string; payload: Record<string, unknown>; variant?: "primary" | "danger" | "success" | "muted" }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map((option) => (
        <ActionButton
          key={option.label}
          url={option.url}
          payload={option.payload}
          label={option.label}
          variant={option.variant ?? "muted"}
        />
      ))}
    </div>
  );
}

export function CloseIcon() {
  return <X className="h-3.5 w-3.5" />;
}
