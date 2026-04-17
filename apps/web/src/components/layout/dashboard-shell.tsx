import Link from "next/link";
import type { ReactNode } from "react";

interface DashboardShellProps {
  children: ReactNode;
  userId: string;
  searchQuery: string;
  activeFilter: string;
  activeNav?: "watchlist" | "alerts" | "insights" | "feed" | "settings";
}

const navItems = [
  { label: "Curated Feed", href: "/dashboard", icon: "dashboard", key: "feed" as const },
  { label: "Watchlist", href: "/dashboard", icon: "visibility", key: "watchlist" as const },
  { label: "Price Alerts", href: "/alerts", icon: "notifications_active", key: "alerts" as const },
  { label: "Market Insights", href: "/settings", icon: "insights", key: "insights" as const },
];

function iconClass() {
  return "material-symbols-outlined align-middle";
}

export function DashboardShell({ children, userId, searchQuery, activeFilter, activeNav = "watchlist" }: DashboardShellProps) {
  const filterHref = (value: string) => {
    const params = new URLSearchParams();
    if (searchQuery) {
      params.set("q", searchQuery);
    }
    params.set("filter", value);
    return `/dashboard?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1]">
      <header className="fixed top-0 z-50 flex w-full items-center justify-between bg-[#131313]/60 px-6 py-4 shadow-[0_40px_40px_-15px_rgba(59,130,246,0.04)] backdrop-blur-xl md:px-8">
        <div className="flex items-center gap-3 md:gap-4">
          <button className="rounded-full p-2 text-[#e5e2e1]/60 transition-colors hover:bg-[#2a2a2a]" aria-label="Open menu">
            <span className={iconClass()}>menu</span>
          </button>
          <h1 className="font-[Manrope] text-lg font-extrabold tracking-tight text-[#e5e2e1] md:text-xl">PriceSift</h1>
        </div>

        <form className="mx-10 hidden max-w-xl flex-1 md:flex" action="/dashboard">
          <input type="hidden" name="filter" value={activeFilter} />
          <div className="relative w-full">
            <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#c2c6d6]">
              search
            </span>
            <input
              name="q"
              defaultValue={searchQuery}
              placeholder="Search your watchlist..."
              className="w-full rounded-full border-none bg-[#353534] py-2.5 pl-12 pr-4 text-sm text-[#e5e2e1] placeholder:text-[#c2c6d6]/60 focus:ring-2 focus:ring-[#adc6ff]/40"
            />
          </div>
        </form>

        <div className="flex items-center gap-3 md:gap-4">
          <button className="rounded-full p-2 text-[#adc6ff] transition-colors hover:bg-[#2a2a2a]" aria-label="Notifications">
            <span className={iconClass()}>notifications</span>
          </button>
          <div className="h-8 w-8 overflow-hidden rounded-full border border-[#424754]/30 bg-[#2a2a2a]" aria-hidden>
            <div className="h-full w-full bg-gradient-to-br from-[#adc6ff] to-[#4d8eff] opacity-80" />
          </div>
        </div>
      </header>

      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col rounded-r-[3rem] bg-[#1c1b1b] px-6 pb-6 pt-24 shadow-2xl shadow-blue-900/5 md:flex">
        <div className="mb-10 px-4">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#c2c6d6]/40">Analyst View</p>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#adc6ff]/10 text-[#adc6ff]">
              <span className={iconClass()} style={{ fontVariationSettings: "'FILL' 1" }}>
                analytics
              </span>
            </div>
            <div>
              <p className="font-[Manrope] text-sm font-bold">Premium Tier</p>
              <p className="mt-1 flex items-center gap-1 text-[10px] text-[#4edea3]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4edea3]" /> Active
              </p>
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={[
                "flex items-center gap-4 rounded-full px-4 py-3 text-sm font-medium transition-all",
                item.key === activeNav ? "bg-[#201f1f] font-bold text-[#adc6ff] shadow-lg shadow-black/20" : "text-[#e5e2e1]/70 hover:bg-[#2a2a2a]",
              ].join(" ")}
            >
              <span className={iconClass()} style={item.key === activeNav ? { fontVariationSettings: "'FILL' 1" } : undefined}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="mt-10 border-t border-[#424754]/20 pt-10">
            <Link
              href="/settings"
              className={[
                "flex items-center gap-4 rounded-full px-4 py-3 text-sm font-medium transition-all",
                activeNav === "settings" ? "bg-[#201f1f] font-bold text-[#adc6ff] shadow-lg shadow-black/20" : "text-[#e5e2e1]/70 hover:bg-[#2a2a2a]",
              ].join(" ")}
            >
              <span className={iconClass()}>settings</span>
              <span>Intelligence Settings</span>
            </Link>
          </div>
        </nav>
      </aside>

      <main className="px-6 pb-32 pt-28 md:ml-64 md:px-12">{children}</main>

      <nav className="fixed bottom-6 left-1/2 z-50 flex w-[90%] max-w-md -translate-x-1/2 items-center justify-around rounded-full bg-[#131313]/60 p-2 shadow-2xl shadow-black/50 backdrop-blur-2xl md:hidden">
        <Link href="/dashboard" className="p-3 text-[#e5e2e1]/40 transition-all hover:text-[#adc6ff]">
          <span className={iconClass()}>home</span>
        </Link>
        <Link href="/dashboard" className="p-3 text-[#e5e2e1]/40 transition-all hover:text-[#adc6ff]">
          <span className={iconClass()}>search</span>
        </Link>
        <Link href="/dashboard" className="rounded-full bg-[#adc6ff]/10 p-3 text-[#adc6ff] transition-all">
          <span className={iconClass()} style={{ fontVariationSettings: "'FILL' 1" }}>
            trending_up
          </span>
        </Link>
        <Link
          href="/settings"
          className={["p-3 transition-all", activeNav === "settings" ? "text-[#adc6ff]" : "text-[#e5e2e1]/40 hover:text-[#adc6ff]"].join(" ")}
        >
          <span className={iconClass()}>person</span>
        </Link>
      </nav>

      <button className="fixed bottom-10 right-10 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#adc6ff]/85 text-[#002e6a]/90 shadow-xl shadow-[#adc6ff]/12 transition-transform hover:scale-105 md:flex" aria-label="Quick Action">
        <span className="material-symbols-outlined text-[26px]">bolt</span>
      </button>
    </div>
  );
}
