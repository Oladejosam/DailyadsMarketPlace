"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const gallery = images.length > 0 ? images : [""];
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
        <img src={gallery[active]} alt={name} className="aspect-square w-full object-cover" />
      </div>
      {gallery.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                active === index ? "border-brand" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function FlashCountdown() {
  const [remaining, setRemaining] = useState<string | null>(null);

  useEffect(() => {
    function tick() {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hours = String(Math.floor(diff / 3_600_000)).padStart(2, "0");
      const minutes = String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, "0");
      const seconds = String(Math.floor((diff % 60_000) / 1000)).padStart(2, "0");
      setRemaining(`${hours}:${minutes}:${seconds}`);
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-white">
      <span className="hidden text-white/80 sm:inline">Ends in</span>
      <span className="rounded bg-black/30 px-2 py-1 font-mono tabular-nums">{remaining ?? "--:--:--"}</span>
    </div>
  );
}

export function ReviewForm({ productId, canReview }: { productId: number; canReview: boolean }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  if (!canReview) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
        <a href="/login" className="font-semibold text-brand-dark underline">Sign in</a> to leave a review for this product.
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not submit review");
      setState("done");
      setTitle("");
      setBody("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit review");
      setState("error");
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-bold text-ink">Write a review</h3>
      <div className="mt-3 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
          >
            <Star
              className={`h-6 w-6 ${value <= rating ? "fill-brand text-brand" : "text-slate-300"}`}
            />
          </button>
        ))}
        <span className="ml-2 text-xs text-slate-500">{rating} of 5</span>
      </div>
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Review title (optional)"
        className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        required
        minLength={5}
        rows={3}
        placeholder="What did you like or dislike about this product?"
        className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={state === "loading"}
        className="mt-3 flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {state === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
        {state === "done" ? "Review submitted ✓" : "Submit review"}
      </button>
    </form>
  );
}
