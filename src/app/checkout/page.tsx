import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { CheckoutForm } from "@/components/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [cart, user] = await Promise.all([getCart(), getCurrentUser()]);
  if (cart.lines.length === 0) redirect("/cart");

  return (
    <div className="container-page py-5">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/cart" className="hover:text-brand-dark">Cart</Link>
        <span>/</span>
        <span className="font-semibold text-ink">Checkout</span>
      </nav>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold text-ink sm:text-2xl">Secure checkout</h1>
        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" /> Buyer protection active
        </span>
      </div>

      <div className="mt-4">
        <CheckoutForm
          lines={cart.lines}
          subtotal={cart.subtotal}
          shippingFee={cart.shippingFee}
          total={cart.total}
          isLoggedIn={Boolean(user)}
          defaults={{
            name: user?.name ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? "",
          }}
        />
      </div>
    </div>
  );
}
