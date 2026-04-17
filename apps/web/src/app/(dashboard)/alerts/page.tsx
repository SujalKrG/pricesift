import { AlertsPageView, type AlertsFilter } from "@/components/alerts/alerts-page-view";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAlertsByUser } from "@/lib/api-client/endpoints/alerts";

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
  const userId = resolved.userId ?? process.env.DASHBOARD_DEFAULT_USER_ID ?? "";
  const filter: AlertsFilter = isAlertsFilter(resolved.filter) ? resolved.filter : "all";

  if (!userId) {
    return (
      <DashboardShell userId="" searchQuery="" activeFilter="all" activeNav="alerts">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Missing user context</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">Open this page with `?userId=` to load your alerts.</p>
        </div>
      </DashboardShell>
    );
  }

  try {
    const alerts = await getAlertsByUser(userId, 100);

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all" activeNav="alerts">
        <AlertsPageView alerts={alerts} userId={userId} activeFilter={filter} />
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
