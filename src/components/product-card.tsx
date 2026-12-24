import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { discountPercent, formatNaira } from "@/lib/format";
import type { ProductCard as ProductCardType } from "@/lib/queries";
import { AddToCartButton, WishlistButton } from "./cart-buttons";

export function ProductCard({
  product,
  isSaved = false,
  isLoggedIn = false,
}: {
  product: ProductCardType;
  isSaved?: boolean;
  isLoggedIn?: boolean;
}) {
  const discount = discountPercent(product.price, product.comparePrice);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-slate-50">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {discount && (
            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
              -{discount}%
            </span>
          )}
          {product.isDeal && (
            <span className="rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase text-white shadow">
              Flash deal
            </span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
              Only {product.stock} left
            </span>
          )}
        </div>
        <div className="absolute right-2 top-2">
          <WishlistButton productId={product.id} saved={isSaved} isLoggedIn={isLoggedIn} compact />
        </div>
        {product.stock < 1 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded bg-ink px-3 py-1 text-xs font-bold text-white">Out of stock</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{product.brand}</p>
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-[13px] font-medium leading-5 text-ink hover:text-brand-dark"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1 text-[11px]">
          <span className="flex items-center gap-0.5 rounded bg-emerald-50 px-1 py-0.5 font-bold text-emerald-700">
            <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
            {(product.ratingScore / 10).toFixed(1)}
          </span>
          <span className="text-slate-400">({product.reviewCount})</span>
          <span className="ml-auto text-slate-400">{product.sold} sold</span>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-extrabold text-ink">{formatNaira(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <span className="text-[11px] text-slate-400 line-through">{formatNaira(product.comparePrice)}</span>
          )}
        </div>

        <Link
          href={`/vendors/${product.vendorSlug}`}
          className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-brand-dark"
        >
          <BadgeCheck className="h-3 w-3 text-sky-500" />
          <span className="truncate">{product.vendorName}</span>
        </Link>

        <div className="mt-auto pt-2">
          <AddToCartButton productId={product.id} stock={product.stock} className="w-full py-2 text-xs" />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  savedIds = [],
  isLoggedIn = false,
  className = "",
}: {
  products: ProductCardType[];
  savedIds?: number[];
  isLoggedIn?: boolean;
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${className}`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isSaved={savedIds.includes(product.id)}
          isLoggedIn={isLoggedIn}
        />
      ))}
    </div>
  );
}
