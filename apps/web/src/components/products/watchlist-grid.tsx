import type { DashboardProduct } from "@/types/product";
import Link from "next/link";

interface WatchlistGridProps {
  products: DashboardProduct[];
  userId: string;
  hasActiveFilters?: boolean;
}

type BadgeTone = "emerald" | "blue" | "red";

interface ProductSignal {
  label: string;
  tone: BadgeTone;
  trendText: string;
  trendIcon: string;
}

function formatCurrency(price: number | null, currency: string): string {
  if (price === null) {
    return "N/A";
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `$${price.toFixed(0)}`;
  }
}

function relativeTime(input: string | null): string {
  if (!input) {
    return "Not checked yet";
  }

  const date = new Date(input);
  const diffMs = date.getTime() - Date.now();
  const diffMinutes = Math.round(diffMs / 60000);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(diffMinutes) < 60) {
    return rtf.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return rtf.format(diffHours, "hour");
  }

  return rtf.format(Math.round(diffHours / 24), "day");
}

function computeSignal(product: DashboardProduct): ProductSignal {
  if (product.currentInStock === false) {
    return { label: "Out of Stock", tone: "red", trendText: "Availability drop", trendIcon: "warning" };
  }

  if (product.lastPriceChangedAt) {
    const ageHours = (Date.now() - new Date(product.lastPriceChangedAt).getTime()) / 3600000;
    if (ageHours <= 24) {
      return { label: "Lowest", tone: "emerald", trendText: "Recent drop signal", trendIcon: "trending_down" };
    }
    if (ageHours <= 72) {
      return { label: "Near Lowest", tone: "blue", trendText: "Price stabilizing", trendIcon: "trending_flat" };
    }
  }

  return { label: "Good Deal", tone: "emerald", trendText: "Healthy pricing", trendIcon: "local_fire_department" };
}

function toneClasses(tone: BadgeTone): string {
  if (tone === "red") {
    return "bg-[#ffb4ab]/10 text-[#ffb4ab]";
  }
  if (tone === "blue") {
    return "bg-[#adc6ff]/10 text-[#adc6ff]";
  }
  return "bg-[#4edea3]/10 text-[#4edea3]";
}

function sparkPathFromPrice(price: number | null): string {
  const base = price ?? 100;
  const step = Math.max(4, Math.min(14, Math.round((base % 97) / 7)));
  const p1 = 34;
  const p2 = Math.max(8, p1 - step);
  const p3 = Math.min(36, p2 + Math.max(3, Math.round(step / 2)));
  const p4 = Math.max(4, p3 - Math.max(4, Math.round(step * 0.9)));
  return `M0,${p1} Q25,${p2} 50,${p3} T100,${p4}`;
}

export function WatchlistGrid({ products, userId, hasActiveFilters = false }: WatchlistGridProps) {
  if (products.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="rounded-xl border border-[#424754]/25 bg-[#1c1b1b] p-10 text-center">
          <h3 className="font-[Manrope] text-xl font-bold text-[#e5e2e1]">No products match your filters</h3>
          <p className="mt-2 text-sm text-[#c2c6d6]/70">Try adjusting search or filter settings.</p>
        </div>
      );
    }

    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const signal = computeSignal(product);
        const price = formatCurrency(product.currentPrice, product.currency);

        return (
          <article
            key={product.id}
            className="group flex flex-col gap-6 rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-6 shadow-[0_40px_40px_-15px_rgba(0,0,0,0.3)] transition-all duration-500 hover:bg-[#201f1f]"
          >
            <Link
              href={`/products/${product.id}${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`}
              className="relative block aspect-square overflow-hidden rounded-lg border border-[#424754]/20 bg-[#101112]"
            >
              {product.imageUrl ? (
                <div className="absolute inset-3 overflow-hidden rounded-md border border-[#424754]/20 bg-[radial-gradient(circle_at_50%_35%,_#2a2a2a_0%,_#171717_65%,_#131313_100%)]">
                  <div className="flex h-full w-full items-center justify-center p-4 sm:p-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="max-h-[92%] max-w-[92%] object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a2a2a] to-[#1c1b1b]">
                  <span className="material-symbols-outlined text-5xl text-[#adc6ff]/40">inventory_2</span>
                </div>
              )}

              <div className="absolute left-5 top-5 z-20">
                <span className={`${toneClasses(signal.tone)} rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider`}>{signal.label}</span>
              </div>
            </Link>

            <div>
              <Link
                href={`/products/${product.id}${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`}
                className="mb-1 block min-h-[56px] overflow-hidden font-[Manrope] text-lg font-bold text-[#e5e2e1] transition-colors group-hover:text-[#adc6ff] hover:text-[#adc6ff] [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]"
              >
                {product.title}
              </Link>
              <p className="mb-4 text-xs uppercase tracking-tighter text-[#c2c6d6]/60">
                {product.store} {product.currentInStock === false ? "| unavailable" : "| tracking"}
              </p>

              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="font-[Manrope] text-3xl font-extrabold text-[#e5e2e1]">{price}</p>
                  <div className={`mt-1 flex items-center gap-1 text-xs font-medium ${signal.tone === "red" ? "text-[#ffb4ab]" : signal.tone === "blue" ? "text-[#adc6ff]" : "text-[#4edea3]"}`}>
                    <span className="material-symbols-outlined text-sm">{signal.trendIcon}</span>
                    {signal.trendText}
                  </div>
                  <p className="mt-2 text-[11px] text-[#c2c6d6]/60">Last checked {relativeTime(product.lastCheckedAt)}</p>
                </div>

                <div className="h-12 w-24">
                  <svg className="h-full w-full" viewBox="0 0 100 40" fill="none" role="img" aria-label={`Trend for ${product.title}`}>
                    <path d={sparkPathFromPrice(product.currentPrice)} className={signal.tone === "red" ? "stroke-[#ffb4ab]" : signal.tone === "blue" ? "stroke-[#adc6ff]" : "stroke-[#4edea3]"} strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </div>
          </article>
        );
      })}

      <Link
        href={`/products/add${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`}
        className="group flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-[#424754]/30 p-6 text-center transition-all hover:border-[#adc6ff]/50 hover:bg-[#adc6ff]/5"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#353534] text-[#adc6ff]/40 transition-colors group-hover:text-[#adc6ff]">
          <span className="material-symbols-outlined text-3xl">add_circle</span>
        </div>
        <div>
          <h3 className="font-[Manrope] font-bold text-[#c2c6d6]">Track more intelligence</h3>
          <p className="mx-auto mt-2 max-w-[220px] text-xs text-[#c2c6d6]/60">
            Paste a URL to expand your watchlist and keep monitoring high-priority products.
          </p>
        </div>
      </Link>
    </div>
  );
}
