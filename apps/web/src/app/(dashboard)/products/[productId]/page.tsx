import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProductDetailView } from "@/components/products/detail/product-detail-view";
import { getProductById, getProductSnapshots } from "@/lib/api-client/endpoints/products";

export const dynamic = "force-dynamic";

type RangeKey = "7d" | "30d" | "90d" | "1y" | "all";

function isRangeKey(value: string | undefined): value is RangeKey {
  return value === "7d" || value === "30d" || value === "90d" || value === "1y" || value === "all";
}

function rangeToLimit(range: RangeKey): number {
  if (range === "7d") {
    return 120;
  }
  if (range === "30d") {
    return 220;
  }
  if (range === "1y") {
    return 365;
  }
  if (range === "all") {
    return 365;
  }
  return 180;
}

interface ProductPageProps {
  params: Promise<{ productId: string }>;
  searchParams: Promise<{
    userId?: string;
    range?: string;
  }>;
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const [{ productId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const userId = resolvedSearch.userId ?? process.env.DASHBOARD_DEFAULT_USER_ID ?? "";
  const range: RangeKey = isRangeKey(resolvedSearch.range) ? resolvedSearch.range : "90d";

  if (!userId) {
    return (
      <DashboardShell userId="" searchQuery="" activeFilter="all">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Missing user context</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">Open this page with a valid `?userId=` query to load product intelligence.</p>
        </div>
      </DashboardShell>
    );
  }

  try {
    const [product, snapshots] = await Promise.all([
      getProductById(userId, productId),
      getProductSnapshots(userId, productId, rangeToLimit(range)),
    ]);

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-wide text-[#adc6ff]">Product Intelligence</p>
            <h1 className="font-[Manrope] text-4xl font-extrabold tracking-tight text-[#e5e2e1] md:text-5xl">Product Detail</h1>
          </div>
          <Link
            href={`/dashboard?userId=${encodeURIComponent(userId)}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2a2a2a] px-5 py-3 text-sm font-semibold text-[#e5e2e1] hover:bg-[#353534]"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Back to Watchlist
          </Link>
        </div>

        <ProductDetailView product={product} snapshots={snapshots} userId={userId} range={range} />
      </DashboardShell>
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load product detail";

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Unable to load product detail</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">{message}</p>
          <div className="mt-4">
            <Link
              href={`/dashboard?userId=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2a2a2a] px-4 py-2 text-sm font-medium text-[#e5e2e1] hover:bg-[#353534]"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Return to dashboard
            </Link>
          </div>
        </div>
      </DashboardShell>
    );
  }
}

