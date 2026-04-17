import { WatchlistEmptyState } from "@/components/dashboard/empty-state";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { WatchlistGrid } from "@/components/products/watchlist-grid";
import { getProductsByUser } from "@/lib/api-client/endpoints/products";
import { resolveActiveUserContext } from "@/lib/user-context/resolve-active-user";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{
    userId?: string;
    q?: string;
    filter?: string;
  }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const resolved = await searchParams;
  const { userId } = await resolveActiveUserContext(resolved);
  const resolvedUserId = userId ?? "";
  const searchQuery = resolved.q?.trim() ?? "";
  const activeFilter = resolved.filter?.trim() || "all";

  let errorMessage: string | null = null;

  if (!userId) {
    errorMessage = "We couldn't load your workspace. Please reopen PriceSift from your dashboard.";
  }

  const products = !errorMessage
    ? await getProductsByUser(resolvedUserId).catch((error: unknown) => {
        errorMessage = error instanceof Error ? error.message : "Failed to load watchlist";
        return [];
      })
    : [];

  const filteredProducts = products.filter((product) => {
    if (searchQuery && !`${product.title} ${product.store}`.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    if (activeFilter === "in_stock") {
      return product.currentInStock !== false;
    }

    if (activeFilter === "lowest") {
      if (!product.lastPriceChangedAt) {
        return false;
      }
      return Date.now() - new Date(product.lastPriceChangedAt).getTime() <= 24 * 3600000;
    }

    return true;
  });

  return (
    <DashboardShell userId={resolvedUserId} searchQuery={searchQuery} activeFilter={activeFilter}>
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-[#adc6ff]">Personalized Curation</p>
          <h2 className="font-[Manrope] text-4xl font-extrabold tracking-tight md:text-5xl">Watchlist</h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={`/dashboard?q=${encodeURIComponent(searchQuery)}&filter=all`}
            className={`rounded-xl px-5 py-3 text-sm font-medium transition-all ${activeFilter === "all" ? "bg-[#201f1f] text-[#adc6ff]" : "bg-[#2a2a2a] text-[#e5e2e1] hover:bg-[#353534]"}`}
          >
            All
          </a>
          <a
            href={`/dashboard?q=${encodeURIComponent(searchQuery)}&filter=in_stock`}
            className={`rounded-xl px-5 py-3 text-sm font-medium transition-all ${activeFilter === "in_stock" ? "bg-[#201f1f] text-[#adc6ff]" : "bg-[#2a2a2a] text-[#e5e2e1] hover:bg-[#353534]"}`}
          >
            In Stock
          </a>
          <a
            href={`/dashboard?q=${encodeURIComponent(searchQuery)}&filter=lowest`}
            className={`rounded-xl px-5 py-3 text-sm font-medium transition-all ${activeFilter === "lowest" ? "bg-[#201f1f] text-[#adc6ff]" : "bg-[#2a2a2a] text-[#e5e2e1] hover:bg-[#353534]"}`}
          >
            Lowest
          </a>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Unable to load watchlist</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">{errorMessage}</p>
        </div>
      ) : products.length === 0 ? (
        <WatchlistEmptyState />
      ) : (
        <WatchlistGrid products={filteredProducts} hasActiveFilters={Boolean(searchQuery) || activeFilter !== "all"} />
      )}
    </DashboardShell>
  );
}
