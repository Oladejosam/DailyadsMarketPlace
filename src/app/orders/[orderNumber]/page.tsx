import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CheckCircle2, Circle, MapPin, Package, Truck } from "lucide-react";
import { getOrderByNumber } from "@/lib/queries";
import { formatDateTime, formatNaira, STATUS_STYLES } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAYMENT_LABELS: Record<string, string> = {
  pay_on_delivery: "Pay on delivery",
  card: "Card payment",
  transfer: "Bank transfer",
};

const TIMELINE = ["pending", "processing", "shipped", "delivered"];

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const record = await getOrderByNumber(orderNumber);
  if (!record) notFound();

  const { order, items } = record;
  const cancelled = order.status === "cancelled";
  const currentIndex = TIMELINE.indexOf(order.status);

  return (
    <div className="container-page py-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-8 w-8 text-emerald-600" />
            <div>
              <h1 className="text-lg font-extrabold text-emerald-900 sm:text-xl">Thank you, {order.customerName.split(" ")[0]}!</h1>
              <p className="text-xs text-emerald-800">
                Your order <strong>{order.orderNumber}</strong> has been placed on {formatDateTime(order.createdAt)}.
                We&apos;ve emailed a confirmation to {order.email}.
              </p>
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[order.status] ?? "bg-white text-ink"}`}>
            {order.status}
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-ink">Order progress</h2>
        {cancelled ? (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            This order was cancelled. Contact support if you need help placing a new order.
          </p>
        ) : (
          <ol className="mt-3 grid gap-3 sm:grid-cols-4">
            {TIMELINE.map((step, index) => {
              const done = index <= currentIndex;
              return (
                <li key={step} className="flex items-center gap-2 sm:flex-col sm:items-start">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                  <div>
                    <p className={`text-xs font-bold capitalize ${done ? "text-ink" : "text-slate-400"}`}>{step}</p>
                    <p className="text-[10px] text-slate-500">
                      {step === "pending" && "We received your order"}
                      {step === "processing" && "Vendors are packing"}
                      {step === "shipped" && "On the way to you"}
                      {step === "delivered" && "Enjoy your purchase"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink"><Package className="h-4 w-4 text-brand" /> Items in this order</h2>
          {items.map((item) => (
            <div key={item.id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <img src={item.imageUrl} alt={item.name} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-[11px] text-slate-500">Sold by {item.vendorName || "Daily Ads vendor"} · Qty {item.quantity}</p>
                <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLES[item.status] ?? "bg-slate-50 text-slate-600"}`}>
                  {item.status}
                </span>
              </div>
              <p className="text-sm font-bold text-ink">{formatNaira(item.unitPrice * item.quantity)}</p>
            </div>
          ))}
        </section>

        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-bold text-ink">Payment summary</h2>
            <dl className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatNaira(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className="font-semibold">{order.shippingFee === 0 ? "Free" : formatNaira(order.shippingFee)}</dd></div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold">{formatNaira(order.total)}</dd></div>
              <div className="flex justify-between pt-1"><dt className="text-slate-500">Payment</dt><dd className="font-semibold">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</dd></div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink"><MapPin className="h-4 w-4 text-brand" /> Delivery address</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {order.customerName}<br />
              {order.address}<br />
              {order.city}, {order.state}<br />
              {order.phone}
            </p>
            {order.notes && <p className="mt-2 rounded bg-slate-50 p-2 text-[11px] text-slate-500">Note: {order.notes}</p>}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink"><Truck className="h-4 w-4 text-brand" /> Need help?</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Track this order anytime with the number <strong>{order.orderNumber}</strong>.
            </p>
            <div className="mt-2 flex gap-2">
              <Link href="/track" className="flex-1 rounded-lg bg-ink px-3 py-2 text-center text-[11px] font-bold text-white">Track order</Link>
              <Link href="/products" className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-[11px] font-semibold text-ink-soft">Keep shopping</Link>
            </div>
          </div>

          <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 p-3 text-[11px] text-emerald-800">
            <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" /> Covered by Daily Ads buyer protection.
          </p>
        </aside>
      </div>
    </div>
  );
}
