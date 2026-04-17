import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AlertsLoading() {
  return (
    <DashboardShell userId="" searchQuery="" activeFilter="all" activeNav="alerts">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-40 rounded-lg bg-[#2a2a2a]" />
        <div className="h-10 w-80 rounded-xl bg-[#1f2020]" />
        <div className="space-y-3">
          <div className="h-28 rounded-xl bg-[#1c1b1b]" />
          <div className="h-28 rounded-xl bg-[#1c1b1b]" />
          <div className="h-28 rounded-xl bg-[#1c1b1b]" />
        </div>
      </div>
    </DashboardShell>
  );
}
