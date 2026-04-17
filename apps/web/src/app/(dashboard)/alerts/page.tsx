import { AlertsPageView, type AlertsFilter } from "@/components/alerts/alerts-page-view";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAlertsByUser } from "@/lib/api-client/endpoints/alerts";
import { resolveActiveUserContext } from "@/lib/user-context/resolve-active-user";

export const dynamic = "force-dynamic";

function isAlertsFilter(value: string | undefined): value is AlertsFilter {
  return value === "all" || value === "important" || value === "price_drops" || value === "target_reached";
}

interface AlertsPageProps {
  searchParams: Promise<{
    userId?: string;
    filter?: string;
  }>;
}

export default async function AlertsPage({ searchParams }: AlertsPageProps) {
  const resolved = await searchParams;
  const { userId } = await resolveActiveUserContext(resolved);
  const filter: AlertsFilter = isAlertsFilter(resolved.filter) ? resolved.filter : "all";

  if (!userId) {
    return (
      <DashboardShell userId="" searchQuery="" activeFilter="all" activeNav="alerts">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">We couldn&apos;t load your workspace.</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">Please reopen PriceSift from your dashboard.</p>
        </div>
      </DashboardShell>
    );
  }

  try {
    const alerts = await getAlertsByUser(userId, 100);

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all" activeNav="alerts">
        <AlertsPageView alerts={alerts} activeFilter={filter} />
      </DashboardShell>
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load alerts";

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all" activeNav="alerts">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Unable to load alerts</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">{message}</p>
        </div>
      </DashboardShell>
    );
  }
}
