import Link from "next/link";
import { PackageSearch, Search } from "lucide-react";
import { getOrderByNumber } from "@/lib/queries";
import { formatDateTime, formatNaira, STATUS_STYLES } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.order) ? params.order[0] : params.order;
  const orderNumber = (raw ?? "").trim().toUpperCase();
  const record = orderNumber ? await getOrderByNumber(orderNumber) : null;

  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-deep">
            <PackageSearch className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-xl font-extrabold text-ink sm:text-2xl">Track your order</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter the order number from your confirmation (e.g. DAM-104201) to see live status.
          </p>
          <form action="/track" className="mt-4 flex gap-2">
            <input
              name="order"
              defaultValue={orderNumber}
              required
              placeholder="DAM-XXXXXX"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm uppercase outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">
              <Search className="h-4 w-4" /> Track
            </button>
          </form>
        </div>

        {orderNumber && !record && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            We couldn&apos;t find an order with number <strong>{orderNumber}</strong>. Check the number and try again.
          </div>
        )}

        {record && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500">Order number</p>
                <p className="text-base font-extrabold text-ink">{record.order.orderNumber}</p>
                <p className="text-[11px] text-slate-500">Placed {formatDateTime(record.order.createdAt)}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLES[record.order.status] ?? "bg-white"}`}>
                {record.order.status}
              </span>
            </div>
            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              <p className="flex justify-between"><span className="text-slate-500">Recipient</span><span className="font-semibold">{record.order.customerName}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Delivering to</span><span className="font-semibold">{record.order.city}, {record.order.state}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Items</span><span className="font-semibold">{record.items.reduce((sum, item) => sum + item.quantity, 0)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Total</span><span className="font-semibold">{formatNaira(record.order.total)}</span></p>
            </div>
            <Link
              href={`/orders/${record.order.orderNumber}`}
              className="mt-3 inline-block rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              View full order details
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
