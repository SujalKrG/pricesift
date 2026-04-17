import Link from "next/link";
import type { AlertItem } from "@/types/alert";

export type AlertsFilter = "all" | "important" | "price_drops" | "target_reached";

interface AlertsPageViewProps {
  alerts: AlertItem[];
  userId: string;
  activeFilter: AlertsFilter;
}

const FILTER_OPTIONS: Array<{ key: AlertsFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "important", label: "Important" },
  { key: "price_drops", label: "Price Drops" },
  { key: "target_reached", label: "Target Reached" },
];

function formatRelativeTime(input: string): string {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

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

function normalizeType(value: string): "price_drop" | "target_reached" | "lowest_price" | "other" {
  if (value === "price_drop") {
    return "price_drop";
  }
  if (value === "target_reached") {
    return "target_reached";
  }
  if (value === "lowest_price") {
    return "lowest_price";
  }
  return "other";
}

function filterAlerts(alerts: AlertItem[], filter: AlertsFilter): AlertItem[] {
  if (filter === "all") {
    return alerts;
  }
  if (filter === "price_drops") {
    return alerts.filter((alert) => normalizeType(alert.type) === "price_drop");
  }
  if (filter === "target_reached") {
    return alerts.filter((alert) => normalizeType(alert.type) === "target_reached");
  }
  return alerts.filter((alert) => {
    const type = normalizeType(alert.type);
    return type === "target_reached" || type === "lowest_price";
  });
}

function alertBadge(type: string): { label: string; classes: string } {
  const normalized = normalizeType(type);
  if (normalized === "price_drop") {
    return { label: "Price Drop", classes: "bg-[#4edea3]/12 text-[#4edea3]" };
  }
  if (normalized === "target_reached") {
    return { label: "Target Reached", classes: "bg-[#adc6ff]/12 text-[#adc6ff]" };
  }
  if (normalized === "lowest_price") {
    return { label: "Important", classes: "bg-[#ffb4ab]/12 text-[#ffb4ab]" };
  }
  return { label: "Alert", classes: "bg-[#2a2a2a] text-[#c2c6d6]" };
}

function buildFilterHref(userId: string, filter: AlertsFilter): string {
  const query = new URLSearchParams();
  if (userId) {
    query.set("userId", userId);
  }
  query.set("filter", filter);
  return `/alerts?${query.toString()}`;
}

function transitionText(alert: AlertItem): { leftLabel: string; left: string; rightLabel: string; right: string } {
  const currency = alert.product.currency || "USD";
  const kind = normalizeType(alert.type);

  if (kind === "target_reached") {
    return {
      leftLabel: "Target",
      left: formatCurrency(alert.oldPrice, currency),
      rightLabel: "Current",
      right: formatCurrency(alert.newPrice ?? alert.product.currentPrice, currency),
    };
  }

  return {
    leftLabel: "Previous",
    left: formatCurrency(alert.oldPrice, currency),
    rightLabel: "Current",
    right: formatCurrency(alert.newPrice ?? alert.product.currentPrice, currency),
  };
}

export function AlertsPageView({ alerts, userId, activeFilter }: AlertsPageViewProps) {
  const filteredAlerts = filterAlerts(alerts, activeFilter);
  const importantCount = alerts.filter((alert) => {
    const type = normalizeType(alert.type);
    return type === "target_reached" || type === "lowest_price";
  }).length;
  const dropCount = alerts.filter((alert) => normalizeType(alert.type) === "price_drop").length;
  const targetCount = alerts.filter((alert) => normalizeType(alert.type) === "target_reached").length;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[Manrope] text-4xl font-extrabold tracking-tight text-[#e5e2e1] md:text-5xl">Alerts</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#c2c6d6]/78">
            Stay on top of price moves and target triggers across your tracked products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#201f1f] p-1">
          {FILTER_OPTIONS.map((option) => (
            <Link
              key={option.key}
              href={buildFilterHref(userId, option.key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] ${
                activeFilter === option.key ? "bg-[#353534] text-[#adc6ff]" : "text-[#c2c6d6]/75 hover:text-[#e5e2e1]"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </section>

      {filteredAlerts.length === 0 ? (
        <section className="rounded-xl border border-[#424754]/25 bg-[#1c1b1b] p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#adc6ff]/10 text-[#adc6ff]">
            <span className="material-symbols-outlined">notifications_none</span>
          </div>
          <h2 className="font-[Manrope] text-xl font-bold text-[#e5e2e1]">
            {alerts.length === 0 ? "No alerts yet" : "No alerts match this filter"}
          </h2>
          <p className="mt-2 text-sm text-[#c2c6d6]/70">
            {alerts.length === 0
              ? "PriceSift will surface alerts here as price changes are detected."
              : "Try another filter to review recent alert activity."}
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          {filteredAlerts.map((alert) => {
            const badge = alertBadge(alert.type);
            const transition = transitionText(alert);

            return (
              <article
                key={alert.id}
                className="rounded-xl border border-[#424754]/18 bg-[#1a1b1d] p-5 transition-colors hover:bg-[#202225]"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#424754]/20 bg-[#111214]">
                    {alert.product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={alert.product.imageUrl} alt={alert.product.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#adc6ff]/45">
                        <span className="material-symbols-outlined">inventory_2</span>
                      </div>
                    )}
                  </div>

                  <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-5">
                      <div className="mb-1 flex items-center gap-3">
                        <span className={`${badge.classes} rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em]`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.08em] text-[#c2c6d6]/55">{formatRelativeTime(alert.createdAt)}</span>
                      </div>
                      <h3 className="font-[Manrope] text-base font-bold text-[#e5e2e1]">{alert.product.title}</h3>
                      <p className="mt-1 text-sm text-[#c2c6d6]/78">{alert.message}</p>
                    </div>

                    <div className="md:col-span-4">
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.1em] text-[#c2c6d6]/55">{transition.leftLabel}</p>
                          <p className="mt-1 text-[#c2c6d6]/80 line-through">{transition.left}</p>
                        </div>
                        <span className="material-symbols-outlined text-[#c2c6d6]/50">arrow_forward</span>
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.1em] text-[#4edea3]">{transition.rightLabel}</p>
                          <p className="mt-1 font-[Manrope] text-lg font-bold text-[#e5e2e1]">{transition.right}</p>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-3 md:flex md:justify-end">
                      <Link
                        href={`/products/${alert.productId}${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#bdd2ff] to-[#5b95ff] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#002e6a]"
                      >
                        View Product
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#424754]/20 bg-[#1a1b1d] p-5">
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/65">Important</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#e5e2e1]">{importantCount}</p>
          <p className="mt-1 text-[11px] text-[#c2c6d6]/70">Target and high-priority signals</p>
        </div>
        <div className="rounded-xl border border-[#424754]/20 bg-[#1a1b1d] p-5">
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/65">Price Drops</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#4edea3]">{dropCount}</p>
          <p className="mt-1 text-[11px] text-[#c2c6d6]/70">Recent downward movement alerts</p>
        </div>
        <div className="rounded-xl border border-[#424754]/20 bg-[#1a1b1d] p-5">
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/65">Target Reached</p>
          <p className="mt-2 font-[Manrope] text-3xl font-extrabold text-[#adc6ff]">{targetCount}</p>
          <p className="mt-1 text-[11px] text-[#c2c6d6]/70">Alerts that crossed user targets</p>
        </div>
      </section>
    </div>
  );
}

