import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { CartView } from "@/components/cart-view";
import { ProductGrid } from "@/components/product-card";
import { EmptyState, SectionHeading } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { getDeals, getWishlistProductIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const [cart, user] = await Promise.all([getCart(), getCurrentUser()]);
  const recommendations = await getDeals(5);
  const savedIds = user ? await getWishlistProductIds(user.id) : [];

  return (
    <div className="container-page py-5">
      <h1 className="text-xl font-extrabold text-ink sm:text-2xl">Your cart</h1>
      <p className="text-xs text-slate-500">
        Review your items, update quantities and checkout securely.
      </p>

      <div className="mt-4">
        {cart.lines.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-10 w-10" />}
            title="Your cart is empty"
            description="Browse flash deals and top picks from verified vendors to start filling it up."
            href="/products"
            actionLabel="Start shopping"
          />
        ) : (
          <CartView
            lines={cart.lines}
            subtotal={cart.subtotal}
            shippingFee={cart.shippingFee}
            total={cart.total}
            freeShippingRemaining={cart.freeShippingRemaining}
            isLoggedIn={Boolean(user)}
          />
        )}
      </div>

      <section className="mt-8">
        <SectionHeading title="Frequently bought together" subtitle="Popular deals you may want to add" href="/products?deals=1" />
        <ProductGrid products={recommendations} savedIds={savedIds} isLoggedIn={Boolean(user)} />
      </section>

      <p className="mt-6 text-center text-xs text-slate-500">
        Have a question about your order?{" "}
        <Link href="/sell#faq" className="font-semibold text-brand-dark underline">Read our delivery FAQ</Link>
      </p>
    </div>
  );
}
