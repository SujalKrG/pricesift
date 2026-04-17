import Link from "next/link";
import type { SettingsPayload } from "@/types/settings";

interface SettingsPageViewProps {
  settings: SettingsPayload;
}

function StatCard({ label, value, accent = "text-[#e5e2e1]" }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="rounded-xl border border-[#424754]/20 bg-[#1f1f1f] p-4">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c2c6d6]/70">{label}</p>
      <p className={`font-[Manrope] text-2xl font-extrabold ${accent}`}>{value}</p>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  enabled,
  icon,
  iconColor,
}: {
  label: string;
  description: string;
  enabled: boolean;
  icon: string;
  iconColor: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[#2a2a2a]/35">
      <div className="flex items-center gap-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-[#2d2d2d] ${iconColor}`}>
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <div>
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-[#c2c6d6]/70">{description}</p>
        </div>
      </div>
      <label className="relative inline-flex cursor-not-allowed items-center opacity-90">
        <input type="checkbox" checked={enabled} readOnly className="peer sr-only" />
        <div className="h-5 w-10 rounded-full bg-[#3a3a3a] peer-checked:bg-[#4edea3] after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-[#d7d7d7] after:bg-white after:transition-all peer-checked:after:translate-x-full" />
      </label>
    </div>
  );
}

export function SettingsPageView({ settings }: SettingsPageViewProps) {
  const memberSince = new Date(settings.user.createdAt).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
  const telegram = settings.telegram;
  const telegramConnected = Boolean(telegram?.isActive);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="font-[Manrope] text-4xl font-extrabold tracking-tight text-[#e5e2e1]">Settings</h2>
        <p className="mt-2 text-sm text-[#c2c6d6]/75">Manage your notification preferences and Telegram integration.</p>
      </header>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-[#424754]/20 bg-[#201f1f] p-6">
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.14em] text-[#adc6ff]">Profile</h3>
            <div className="space-y-4">
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/65">Email</p>
                <div className="rounded-lg border border-[#424754]/20 bg-[#181818] px-3 py-2 text-sm text-[#e5e2e1]">
                  {settings.user.email}
                </div>
              </div>
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.12em] text-[#c2c6d6]/65">Member Since</p>
                <div className="rounded-lg border border-[#424754]/20 bg-[#181818] px-3 py-2 text-sm text-[#e5e2e1]">
                  {memberSince}
                </div>
              </div>
              <p className="text-xs text-[#c2c6d6]/65">Profile editing will be enabled once account settings endpoints are available.</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#424754]/20 bg-[#201f1f] p-6">
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.14em] text-[#adc6ff]">Preference Source</h3>
            <p className="text-sm text-[#e5e2e1]">
              {settings.preferences.source === "latest_active_watch" ? "Using your latest active watch configuration." : "Using default preference values."}
            </p>
            <p className="mt-2 text-xs text-[#c2c6d6]/70">Cooldown window: {settings.preferences.cooldownHours} hour(s)</p>
          </div>
        </aside>

        <div className="space-y-8 lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-[#424754]/20 bg-[#1b1b1b]">
            <div className="border-b border-[#424754]/20 p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#adc6ff]">Alert Preferences</h3>
              <p className="mt-1 text-xs text-[#c2c6d6]/70">These reflect your current watch configuration. Editing from this page is coming soon.</p>
            </div>

            <div className="divide-y divide-[#424754]/20">
              <ToggleRow
                label="Price Drop Alerts"
                description="Notify when a tracked price moves down."
                enabled={settings.preferences.alertOnPriceDrop}
                icon="trending_down"
                iconColor="text-[#4edea3]"
              />
              <ToggleRow
                label="Target Reached Alerts"
                description="Notify when price reaches your target threshold."
                enabled={settings.preferences.alertOnTargetReached}
                icon="ads_click"
                iconColor="text-[#adc6ff]"
              />
              <ToggleRow
                label="Lowest Price Alerts"
                description="Notify when a new tracked historical low is detected."
                enabled={settings.preferences.alertOnLowestPrice}
                icon="low_priority"
                iconColor="text-[#adc6ff]"
              />
              <ToggleRow
                label="Back In Stock Alerts"
                description="Notify when a previously unavailable item comes back."
                enabled={settings.preferences.alertOnBackInStock}
                icon="inventory_2"
                iconColor="text-[#adc6ff]"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#424754]/20 bg-[#1b1b1b] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0088cc]/15 text-[#4cb9f6]">
                  <span className="material-symbols-outlined">send</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#adc6ff]">Telegram Integration</h3>
                    <span
                      className={[
                        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase",
                        telegramConnected ? "bg-[#4edea3]/15 text-[#4edea3]" : "bg-[#353534] text-[#c2c6d6]",
                      ].join(" ")}
                    >
                      <span className={["h-1.5 w-1.5 rounded-full", telegramConnected ? "bg-[#4edea3]" : "bg-[#8c909f]"].join(" ")} />
                      {telegramConnected ? "Connected" : "Not Connected"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#e5e2e1]">
                    {telegramConnected
                      ? telegram?.telegramUsername
                        ? `@${telegram.telegramUsername}`
                        : `Chat: ${telegram?.telegramChatId}`
                      : "Connect Telegram to receive alert messages in real-time."}
                  </p>
                  {telegramConnected && telegram?.lastTestedAt ? (
                    <p className="mt-1 text-xs text-[#c2c6d6]/70">Last tested: {new Date(telegram.lastTestedAt).toLocaleString("en-IN")}</p>
                  ) : null}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled
                  className="rounded-lg border border-[#424754]/30 bg-[#2a2a2a] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c2c6d6] opacity-70"
                >
                  Test Notification
                </button>
                <button
                  type="button"
                  disabled
                  className="rounded-lg border border-[#ffb4ab]/25 bg-[#3d2020]/60 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffb4ab] opacity-70"
                >
                  Disconnect
                </button>
              </div>
            </div>
            <p className="mt-4 text-xs text-[#c2c6d6]/70">
              Telegram actions are not wired in this UI yet. Current connection status is live from backend data.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Active Products" value={settings.stats.activeProducts} />
            <StatCard label="Active Watches" value={settings.stats.activeWatches} />
            <StatCard label="Unread Alerts" value={settings.stats.unreadAlerts} accent="text-[#4edea3]" />
          </div>

          <div className="rounded-xl border border-[#424754]/20 bg-[#1b1b1b] p-5 text-sm text-[#c2c6d6]/80">
            Need to tune thresholds? Update watches from your{" "}
            <Link href="/dashboard" className="font-semibold text-[#adc6ff] hover:underline">
              Watchlist
            </Link>{" "}
            or review alert activity in{" "}
            <Link href="/alerts" className="font-semibold text-[#adc6ff] hover:underline">
              Alerts
            </Link>
            .
          </div>
        </div>
      </section>
    </div>
  );
}
