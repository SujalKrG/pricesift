import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AddProductForm } from "@/components/products/add-product-form";
import { requireServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

interface AddProductPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AddProductPage({ searchParams }: AddProductPageProps) {
  await searchParams;
  const session = await requireServerSession();
  const userId = session.user.id;

  return (
    <DashboardShell searchQuery="" activeFilter="all">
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
