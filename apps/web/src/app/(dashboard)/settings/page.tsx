import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SettingsPageView } from "@/components/settings/settings-page-view";
import { getSettingsByUser } from "@/lib/api-client/endpoints/settings";
import { resolveActiveUserContext } from "@/lib/user-context/resolve-active-user";

export const dynamic = "force-dynamic";

interface SettingsPageProps {
  searchParams: Promise<{
    userId?: string;
  }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const resolved = await searchParams;
  const { userId } = await resolveActiveUserContext(resolved);

  if (!userId) {
    return (
      <DashboardShell userId="" searchQuery="" activeFilter="all" activeNav="settings">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">We couldn&apos;t load your settings.</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">Try returning to your dashboard or refreshing the page.</p>
        </div>
      </DashboardShell>
    );
  }

  try {
    const settings = await getSettingsByUser(userId);

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all" activeNav="settings">
        <SettingsPageView settings={settings} />
      </DashboardShell>
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load settings";

    return (
      <DashboardShell userId={userId} searchQuery="" activeFilter="all" activeNav="settings">
        <div className="rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-6 text-[#ffdad6]">
          <p className="font-[Manrope] text-lg font-bold">Unable to load settings</p>
          <p className="mt-2 text-sm text-[#ffdad6]/80">{message}</p>
        </div>
      </DashboardShell>
    );
  }
}
