import Link from "next/link";
import type { DashboardProduct, ProductSnapshot } from "@/types/product";

type RangeKey = "7d" | "30d" | "90d" | "1y" | "all";

interface ProductDetailViewProps {
  product: DashboardProduct;
  snapshots: ProductSnapshot[];
  userId: string;
  range: RangeKey;
}

interface PriceStats {
  lowest: number | null;
  highest: number | null;
  average: number | null;
  current: number | null;
  currentVsAveragePct: number | null;
  trendPct: number | null;
}

const RANGE_OPTIONS: Array<{ key: RangeKey; label: string; days: number | null }> = [
  { key: "7d", label: "7D", days: 7 },
  { key: "30d", label: "30D", days: 30 },
  { key: "90d", label: "90D", days: 90 },
  { key: "1y", label: "1Y", days: 365 },
  { key: "all", label: "ALL", days: null },
];

function formatCurrency(value: number | null, currency: string): string {
  if (value === null) {
    return "N/A";
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency || "USD"} ${value.toFixed(0)}`;
  }
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatSignedPct(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "N/A";
  }

  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

function getRangeDays(range: RangeKey): number | null {
  return RANGE_OPTIONS.find((option) => option.key === range)?.days ?? 90;
}

function filterSnapshotsByRange(snapshots: ProductSnapshot[], range: RangeKey): ProductSnapshot[] {
  const days = getRangeDays(range);
  if (days === null) {
    return snapshots;
  }

  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  return snapshots.filter((snapshot) => {
    const ts = new Date(snapshot.capturedAt).getTime();
    return Number.isFinite(ts) && ts >= since;
  });
}

function computeStats(product: DashboardProduct, snapshots: ProductSnapshot[]): PriceStats {
  const prices = snapshots.map((snapshot) => snapshot.price).filter((price) => Number.isFinite(price) && price > 0);
  const current = product.currentPrice;

  if (prices.length === 0) {
    return {
      lowest: current,
      highest: current,
      average: current,
      current,
      currentVsAveragePct: null,
      trendPct: null,
    };
  }

  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const sum = prices.reduce((acc, value) => acc + value, 0);
  const average = prices.length > 0 ? sum / prices.length : null;
  const first = prices[0] ?? null;
  const last = prices[prices.length - 1] ?? null;

  const currentVsAveragePct =
    current !== null && average !== null && average > 0 ? ((current - average) / average) * 100 : null;

  const trendPct = first !== null && last !== null && first > 0 ? ((last - first) / first) * 100 : null;

  return {
    lowest,
    highest,
    average,
    current,
    currentVsAveragePct,
    trendPct,
  };
}

function chartPath(snapshots: ProductSnapshot[]): string {
  if (snapshots.length === 0) {
    return "";
  }

  const prices = snapshots.map((snapshot) => snapshot.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const spread = max - min || 1;

  return snapshots
    .map((snapshot, index) => {
      const x = snapshots.length === 1 ? 0 : (index / (snapshots.length - 1)) * 1000;
      const normalized = (snapshot.price - min) / spread;
      const y = 180 - normalized * 140;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function areaPath(line: string): string {
  if (!line) {
    return "";
  }

  const lastSegment = line.trim().split(" ").pop();
  if (!lastSegment) {
    return "";
  }
  const x = Number.parseFloat(lastSegment.replace(/^L|^M/, "").split(",")[0] ?? "1000");
  return `${line} L${x},200 L0,200 Z`;
}

function intelligenceMessage(stats: PriceStats): { heading: string; body: string; accent: "green" | "blue" | "red" } {
  if (stats.current === null || stats.average === null) {
    return {
      heading: "Insufficient data",
      body: "PriceSift is still building enough history to produce a stronger deal signal.",
      accent: "blue",
    };
  }

  if (stats.currentVsAveragePct !== null && stats.currentVsAveragePct <= -8) {
    return {
      heading: "Strong buy zone",
      body: "Current price is meaningfully below the observed average, with a favorable historical signal.",
      accent: "green",
    };
  }

  if (stats.currentVsAveragePct !== null && stats.currentVsAveragePct >= 8) {
    return {
      heading: "Above recent baseline",
      body: "Current price is above the observed average. Consider waiting for the next downward move.",
      accent: "red",
    };
  }

  return {
    heading: "Near fair value",
    body: "Current price is close to its recent average. Monitor short-term trend and alert targets.",
    accent: "blue",
  };
}

function buildRangeHref(productId: string, userId: string, range: RangeKey): string {
  const query = new URLSearchParams();
  if (userId) {
    query.set("userId", userId);
  }
  query.set("range", range);
  return `/products/${productId}?${query.toString()}`;
}

export function ProductDetailView({ product, snapshots, userId, range }: ProductDetailViewProps) {
  const rangeSnapshots = filterSnapshotsByRange(snapshots, range);
  const effectiveSnapshots = rangeSnapshots.length > 0 ? rangeSnapshots : snapshots;
  const stats = computeStats(product, effectiveSnapshots);
  const line = chartPath(effectiveSnapshots);
  const area = areaPath(line);
  const intelligence = intelligenceMessage(stats);
  const hasChartData = effectiveSnapshots.length >= 2 && Boolean(line);

  return (
    <div className="space-y-7">
      <section className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:items-center">
        <div className="relative overflow-hidden rounded-xl border border-[#424754]/20 bg-[#202124] p-4 shadow-[0_28px_34px_-22px_rgba(0,0,0,0.5)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_18%,_rgba(173,198,255,0.18)_0%,_transparent_48%)]" />
          <div className="relative flex aspect-[4/3] items-center justify-center rounded-lg bg-[radial-gradient(circle_at_50%_30%,_rgba(173,198,255,0.08)_0%,_rgba(27,28,30,0.92)_50%,_#1a1b1d_100%)] p-3">
            <div className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_40px_rgba(173,198,255,0.08)]" />
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.imageUrl} alt={product.title} className="max-h-full max-w-full scale-[1.08] object-contain" />
            ) : (
              <span className="material-symbols-outlined text-6xl text-[#adc6ff]/40">inventory_2</span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/55">
              <span className="rounded-full bg-[#adc6ff]/10 px-3 py-1 text-[#adc6ff]">{product.store}</span>
              <span>{product.currentInStock === false ? "Out of Stock" : "Tracking Active"}</span>
            </div>
            <h1 className="font-[Manrope] text-3xl font-extrabold leading-tight text-[#e5e2e1] md:text-4xl">{product.title}</h1>
            <p className="text-sm text-[#c2c6d6]/75">Last checked {formatDateTime(product.lastCheckedAt)}</p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#c2c6d6]/78">Current Price</p>
              <p className="font-[Manrope] text-5xl font-black tracking-tight text-[#e5e2e1]">
                {formatCurrency(product.currentPrice, product.currency)}
              </p>
            </div>
            <div
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                stats.currentVsAveragePct !== null && stats.currentVsAveragePct < 0
                  ? "bg-[#4edea3]/10 text-[#4edea3]"
                  : "bg-[#adc6ff]/10 text-[#adc6ff]"
              }`}
            >
              vs Avg {formatSignedPct(stats.currentVsAveragePct)}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#c6d8ff] to-[#5e98ff] px-6 py-3 text-sm font-extrabold text-[#002e6a] shadow-[0_14px_28px_-14px_rgba(91,149,255,0.82)] hover:from-[#d2e0ff] hover:to-[#72a5ff]"
            >
              Open Product
              <span className="material-symbols-outlined text-sm">open_in_new</span>
            </a>
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#424754]/20 bg-[#252629]/80 px-6 py-3 text-sm font-semibold text-[#e5e2e1]/90 hover:border-[#adc6ff]/35 hover:bg-[#36383c]"
            >
              View Store
              <span className="material-symbols-outlined text-sm">storefront</span>
            </a>
          </div>
        </div>
      </section>

      <section
        className={`mt-[10px] rounded-xl border p-7 ${
          intelligence.accent === "green"
            ? "border-[#4edea3]/30 bg-[linear-gradient(180deg,rgba(78,222,163,0.14)_0%,rgba(78,222,163,0.07)_100%)]"
            : intelligence.accent === "red"
              ? "border-[#ffb4ab]/30 bg-[linear-gradient(180deg,rgba(255,180,171,0.14)_0%,rgba(255,180,171,0.06)_100%)]"
              : "border-[#adc6ff]/30 bg-[linear-gradient(180deg,rgba(173,198,255,0.14)_0%,rgba(173,198,255,0.06)_100%)]"
        }`}
      >
        <h2 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">{intelligence.heading}</h2>
        <p className="mt-2 text-sm leading-7 text-[#e5e2e1]/82">
          {intelligence.body} Current price versus <span className="font-semibold text-[#adc6ff]">average</span> is{" "}
          <span className="font-semibold text-[#adc6ff]">{formatSignedPct(stats.currentVsAveragePct)}</span>, and the tracked{" "}
          <span className="font-semibold text-[#4edea3]">lowest</span> is{" "}
          <span className="font-semibold text-[#4edea3]">{formatCurrency(stats.lowest, product.currency)}</span>.
        </p>
      </section>

      <section className="rounded-xl border border-[#424754]/20 bg-[#1a1b1e] p-6 shadow-[0_24px_32px_-24px_rgba(0,0,0,0.45)]">
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">Price History</h2>
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#201f1f] p-1">
            {RANGE_OPTIONS.map((option) => (
              <Link
                key={option.key}
                href={buildRangeHref(product.id, userId, option.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  range === option.key ? "bg-[#353534] text-[#adc6ff]" : "text-[#c2c6d6]/75 hover:text-[#e5e2e1]"
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        <div
          className={`relative overflow-hidden rounded-lg border border-[#424754]/15 bg-[#121212] p-4 ${
            hasChartData ? "h-72" : "h-60"
          }`}
        >
          {hasChartData ? (
            <svg viewBox="0 0 1000 200" className="h-full w-full" preserveAspectRatio="none" role="img" aria-label="Price history trend">
              <defs>
                <linearGradient id="price-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4d8eff" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4d8eff" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#price-area)" />
              <path d={line} fill="none" stroke="#adc6ff" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          ) : (
            <div className="relative flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 border-t border-dashed border-[#424754]/35" />
              <div className="relative rounded-full bg-[#adc6ff]/10 p-3 text-[#adc6ff]">
                <span className="material-symbols-outlined">query_stats</span>
              </div>
              <p className="relative max-w-md text-sm text-[#c2c6d6]/75">
                Not enough data yet. PriceSift will enrich this as tracking continues.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4edea3]/20 bg-[#1b1f1d] p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c2c6d6]/65">Lowest</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#4edea3]">{formatCurrency(stats.lowest, product.currency)}</p>
        </div>
        <div className="rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c2c6d6]/65">Average</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#e5e2e1]">{formatCurrency(stats.average, product.currency)}</p>
        </div>
        <div className="rounded-xl border border-[#ffb4ab]/20 bg-[#1f1a1a] p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c2c6d6]/65">Highest</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#ffb4ab]">{formatCurrency(stats.highest, product.currency)}</p>
        </div>
        <div className="rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#c2c6d6]/65">Trend</p>
          <p className={`mt-2 font-[Manrope] text-3xl font-extrabold ${stats.trendPct !== null && stats.trendPct <= 0 ? "text-[#4edea3]" : "text-[#adc6ff]"}`}>
            {formatSignedPct(stats.trendPct)}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#424754]/20 bg-[#1b1d20] p-6 shadow-[0_20px_30px_-26px_rgba(0,0,0,0.45)]">
          <h2 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">Alert Controls</h2>
          <p className="mt-2 text-sm text-[#c2c6d6]/75">
            Set target price and notification preferences
          </p>
          <div className="mt-6 space-y-5">
            <label className="block text-xs uppercase tracking-[0.2em] text-[#c2c6d6]/70">Target Price</label>
            <input
              value={product.currentPrice !== null ? Math.max(1, Math.round(product.currentPrice * 0.95)).toString() : ""}
              readOnly
              className="w-full rounded-xl border border-[#424754]/25 bg-[#141416] px-4 py-3 text-sm font-semibold text-[#e5e2e1] outline-none focus:border-[#adc6ff]/50"
            />
            <div className="space-y-3 border-t border-[#424754]/20 pt-4 text-sm text-[#c2c6d6]/85">
              <div className="flex items-center justify-between">
                <span>Notify on price drop</span>
                <button
                  type="button"
                  aria-label="Notify on price drop"
                  className="relative h-6 w-11 rounded-full bg-[#4edea3]/30 p-0.5"
                >
                  <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-[#4edea3]" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span>Notify on out of stock</span>
                <button
                  type="button"
                  aria-label="Notify on out of stock"
                  className="relative h-6 w-11 rounded-full bg-[#2f3033] p-0.5"
                >
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#a2a5ad]" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#424754]/20 bg-[#1a1c1f] p-6">
          <h2 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">Merchant Comparison</h2>
          <p className="mt-2 text-sm text-[#c2c6d6]/75">
            Multi-store comparison is not available yet. Showing current tracked merchant.{" "}
            <span className="text-[#adc6ff]/80">More stores coming soon.</span>
          </p>
          <div className="mt-5 overflow-hidden rounded-lg border border-[#424754]/20">
            <table className="w-full text-sm">
              <thead className="bg-[#201f1f] text-xs uppercase tracking-[0.15em] text-[#c2c6d6]/75">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Merchant</th>
                  <th className="px-4 py-3 text-right font-semibold">Price</th>
                  <th className="px-4 py-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#424754]/20 transition-colors hover:bg-[#202225]">
                  <td className="px-4 py-4 font-semibold text-[#e5e2e1]">
                    <span className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-[#adc6ff]/85">storefront</span>
                      {product.store}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-[#e5e2e1]">{formatCurrency(product.currentPrice, product.currency)}</td>
                  <td className="px-4 py-4 text-right">
                    <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] ${product.currentInStock === false ? "bg-[#ffb4ab]/10 text-[#ffb4ab]" : "bg-[#4edea3]/10 text-[#4edea3]"}`}>
                      {product.currentInStock === false ? "Out" : "In Stock"}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
