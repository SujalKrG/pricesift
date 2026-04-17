import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function ProductDetailLoading() {
  return (
    <DashboardShell userId="" searchQuery="" activeFilter="all">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-56 rounded-lg bg-[#2a2a2a]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="aspect-[4/3] rounded-xl bg-[#1c1b1b]" />
          <div className="space-y-4">
            <div className="h-10 w-4/5 rounded-lg bg-[#1c1b1b]" />
            <div className="h-6 w-2/5 rounded-lg bg-[#1c1b1b]" />
            <div className="h-14 w-3/5 rounded-lg bg-[#1c1b1b]" />
          </div>
        </div>
        <div className="h-52 rounded-xl bg-[#1c1b1b]" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="h-24 rounded-xl bg-[#1c1b1b]" />
          <div className="h-24 rounded-xl bg-[#1c1b1b]" />
          <div className="h-24 rounded-xl bg-[#1c1b1b]" />
          <div className="h-24 rounded-xl bg-[#1c1b1b]" />
        </div>
      </div>
    </DashboardShell>
  );
}

