import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SettingsLoading() {
  return (
    <DashboardShell userId="" searchQuery="" activeFilter="all" activeNav="settings">
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-52 rounded-lg bg-[#2a2a2a]" />
        <div className="h-4 w-80 rounded-lg bg-[#222]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <div className="h-52 rounded-xl bg-[#1f1f1f]" />
            <div className="h-36 rounded-xl bg-[#1f1f1f]" />
          </div>
          <div className="space-y-6 lg:col-span-8">
            <div className="h-72 rounded-xl bg-[#1f1f1f]" />
            <div className="h-40 rounded-xl bg-[#1f1f1f]" />
            <div className="h-28 rounded-xl bg-[#1f1f1f]" />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

