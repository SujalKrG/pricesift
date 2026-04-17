import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AddProductForm } from "@/components/products/add-product-form";
import { resolveActiveUserContext } from "@/lib/user-context/resolve-active-user";

export const dynamic = "force-dynamic";

interface AddProductPageProps {
  searchParams: Promise<{
    userId?: string;
  }>;
}

export default async function AddProductPage({ searchParams }: AddProductPageProps) {
  const resolved = await searchParams;
  const { userId } = await resolveActiveUserContext(resolved);

  if (!userId) {
    return (
      <DashboardShell userId="" searchQuery="" activeFilter="all">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">We couldn&apos;t load your workspace.</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">Please reopen PriceSift from your dashboard.</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell userId={userId} searchQuery="" activeFilter="all">
      <div className="mb-12 flex flex-col gap-4">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-[#adc6ff]">Product Ingestion</p>
          <h2 className="font-[Manrope] text-4xl font-extrabold tracking-tight md:text-5xl">Add a Product</h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-[#c2c6d6]/75">
          Paste a product link to start tracking price changes and deal signals.
        </p>
      </div>

      <AddProductForm userId={userId} />
    </DashboardShell>
  );
}
