"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Store } from "lucide-react";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const labelClass = "block text-xs font-semibold text-ink-soft";

export function StoreApplyForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/vendor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "apply",
          storeName: String(form.get("storeName") ?? ""),
          tagline: String(form.get("tagline") ?? ""),
          description: String(form.get("description") ?? ""),
          location: String(form.get("location") ?? ""),
          phone: String(form.get("phone") ?? ""),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error ?? "Could not create your store");
      router.push("/vendor");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your store");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Store name
          <input name="storeName" required defaultValue={defaultName} className={inputClass} placeholder="e.g. Amara Fashion House" />
        </label>
        <label className={labelClass}>
          Store location
          <input name="location" required defaultValue="Lagos, Nigeria" className={inputClass} />
        </label>
      </div>
      <label className={labelClass}>
        Short tagline
        <input name="tagline" className={inputClass} placeholder="What makes your store special?" maxLength={120} />
      </label>
      <label className={labelClass}>
        Store description
        <textarea name="description" required rows={4} minLength={20} className={inputClass} placeholder="Tell buyers about your products, shipping times and what you stand for." />
      </label>
      <label className={labelClass}>
        Business phone
        <input name="phone" className={inputClass} placeholder="+234 800 000 0000" />
      </label>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
        Create store
      </button>
      <p className="text-center text-[11px] text-slate-500">
        Stores are reviewed by our vendor team. Most applications are approved within 24 hours.
      </p>
    </form>
  );
}

export function StoreSettingsForm({
  vendor,
}: {
  vendor: { storeName: string; tagline: string; description: string; location: string; phone: string | null; bannerUrl: string | null };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/vendor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-store",
          storeName: String(form.get("storeName") ?? ""),
          tagline: String(form.get("tagline") ?? ""),
          description: String(form.get("description") ?? ""),
          location: String(form.get("location") ?? ""),
          phone: String(form.get("phone") ?? ""),
          bannerUrl: String(form.get("bannerUrl") ?? ""),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error ?? "Could not save changes");
      setMessage("Store profile updated.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Store name
          <input name="storeName" required defaultValue={vendor.storeName} className={inputClass} />
        </label>
        <label className={labelClass}>
          Location
          <input name="location" defaultValue={vendor.location} className={inputClass} />
        </label>
      </div>
      <label className={labelClass}>
        Tagline
        <input name="tagline" defaultValue={vendor.tagline} className={inputClass} />
      </label>
      <label className={labelClass}>
        Description
        <textarea name="description" rows={5} defaultValue={vendor.description} className={inputClass} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Business phone
          <input name="phone" defaultValue={vendor.phone ?? ""} className={inputClass} />
        </label>
        <label className={labelClass}>
          Banner image URL
          <input name="bannerUrl" defaultValue={vendor.bannerUrl ?? ""} className={inputClass} placeholder="https://…" />
        </label>
      </div>
      {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{message}</p>}
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
      </button>
    </form>
  );
}

export type VendorProductDraft = {
  id?: number;
  name: string;
  brand: string;
  categoryId: number;
  price: number;
  comparePrice: number | null;
  stock: number;
  imageUrl: string;
  gallery: string[];
  highlights: string[];
  description: string;
  isDeal: boolean;
  isActive: boolean;
};

export function VendorProductForm({
  categories,
  product,
}: {
  categories: { id: number; name: string }[];
  product?: VendorProductDraft;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const editing = Boolean(product?.id);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      brand: String(form.get("brand") ?? ""),
      categoryId: Number(form.get("categoryId") ?? 0),
      price: Number(form.get("price") ?? 0),
      comparePrice: form.get("comparePrice") ? Number(form.get("comparePrice")) : null,
      stock: Number(form.get("stock") ?? 0),
      imageUrl: String(form.get("imageUrl") ?? ""),
      gallery: String(form.get("gallery") ?? ""),
      highlights: String(form.get("highlights") ?? ""),
      description: String(form.get("description") ?? ""),
      isDeal: form.get("isDeal") === "on",
      isActive: form.get("isActive") === "on",
    };

    try {
      const res = await fetch(editing ? `/api/vendor/products/${product?.id}` : "/api/vendor/products", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error ?? "Could not save the product");
      router.push("/vendor");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`${labelClass} sm:col-span-2`}>
            Product name
            <input name="name" required defaultValue={product?.name} className={inputClass} placeholder="e.g. Samsung Galaxy A55 5G — 256GB" />
          </label>
          <label className={labelClass}>
            Brand
            <input name="brand" defaultValue={product?.brand ?? ""} className={inputClass} placeholder="Samsung" />
          </label>
          <label className={labelClass}>
            Category
            <select name="categoryId" required defaultValue={product?.categoryId ?? ""} className={inputClass}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Price (₦)
            <input name="price" type="number" min={100} required defaultValue={product?.price} className={inputClass} />
          </label>
          <label className={labelClass}>
            Compare-at price (₦) — optional
            <input name="comparePrice" type="number" min={0} defaultValue={product?.comparePrice ?? ""} className={inputClass} />
          </label>
          <label className={labelClass}>
            Stock quantity
            <input name="stock" type="number" min={0} required defaultValue={product?.stock ?? 0} className={inputClass} />
          </label>
          <label className={labelClass}>
            Main image URL
            <input name="imageUrl" required defaultValue={product?.imageUrl} className={inputClass} placeholder="https://…" />
          </label>
        </div>
        <label className={labelClass}>
          Description
          <textarea name="description" rows={4} defaultValue={product?.description} className={inputClass} placeholder="Describe the product, what's in the box and warranty details." />
        </label>
        <label className={labelClass}>
          Extra image URLs (one per line)
          <textarea
            name="gallery"
            rows={2}
            defaultValue={(product?.gallery ?? []).filter((url) => url !== product?.imageUrl).join("\n")}
            className={inputClass}
            placeholder="https://…"
          />
        </label>
        <label className={labelClass}>
          Key features (one per line)
          <textarea name="highlights" rows={4} defaultValue={(product?.highlights ?? []).join("\n")} className={inputClass} placeholder={"6.6\" AMOLED display\n5,000mAh battery"} />
        </label>
      </div>

      <aside className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-bold text-ink">Visibility</p>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-4 w-4 accent-brand" />
            Publish this product
          </label>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" name="isDeal" defaultChecked={product?.isDeal ?? false} className="h-4 w-4 accent-brand" />
            Include in flash deals
          </label>
          <p className="mt-2 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-500">
            Flash deals appear on the homepage. Use them for genuine discounts only.
          </p>
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {editing ? "Save product" : "Publish product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/vendor")}
          className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-ink-soft hover:border-slate-300"
        >
          Cancel
        </button>
      </aside>
    </form>
  );
}
