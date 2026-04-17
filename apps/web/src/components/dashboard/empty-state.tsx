import Link from "next/link";

interface WatchlistEmptyStateProps {
  userId: string;
}

export function WatchlistEmptyState({ userId }: WatchlistEmptyStateProps) {
  const addHref = `/products/add${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`;

  return (
    <section className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="group relative flex min-h-[500px] flex-col items-center justify-center overflow-hidden rounded-xl bg-[#1c1b1b] lg:col-span-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(173,198,255,0.20)_0%,_transparent_60%)] opacity-30" />

          <div className="relative mb-12">
            <div className="absolute -left-8 -top-8 h-16 w-16 rounded-full bg-[#adc6ff]/20 blur-2xl" />
            <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-[#4edea3]/10 blur-3xl" />
            <div className="relative z-10 flex h-32 w-32 items-center justify-center rounded-xl bg-[#2a2a2a] shadow-2xl">
              <span className="material-symbols-outlined text-6xl text-[#adc6ff]/40">monitoring</span>
              <div className="absolute left-0 top-0 h-[2px] w-full bg-[#adc6ff]/30 shadow-[0_0_15px_#adc6ff]" />
            </div>
          </div>

          <div className="relative z-10 max-w-md px-8 text-center">
            <h3 className="mb-4 font-[Manrope] text-2xl font-bold tracking-tight">No products tracked yet</h3>
            <p className="mb-10 text-sm leading-relaxed text-[#c2c6d6]">
              Your personal intelligence feed is currently dormant. Start monitoring price shifts and availability trends by
              adding your first product to the curator.
            </p>
            <Link
              href={addHref}
              className="mx-auto inline-flex items-center gap-3 rounded-xl bg-gradient-to-br from-[#adc6ff] to-[#4d8eff] px-10 py-4 font-[Manrope] font-bold tracking-tight text-[#002e6a] shadow-xl shadow-[#adc6ff]/10 transition-all hover:scale-[1.02] active:scale-95"
            >
              <span className="material-symbols-outlined">add_circle</span>
              Add Product
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:col-span-4">
          <article className="group flex flex-col gap-6 rounded-xl bg-[#201f1f] p-8 transition-colors hover:bg-[#2a2a2a]">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#353534]">
              <span className="material-symbols-outlined text-[#adc6ff]">bolt</span>
            </div>
            <div>
              <h4 className="mb-2 font-[Manrope] text-lg font-bold">Instant Alerts</h4>
              <p className="text-sm leading-relaxed text-[#c2c6d6]">
                Get notified the second price drops below your target threshold with millisecond accuracy.
              </p>
            </div>
          </article>

          <article className="group flex flex-col gap-6 rounded-xl bg-[#201f1f] p-8 transition-colors hover:bg-[#2a2a2a]">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#353534]">
              <span className="material-symbols-outlined text-[#4edea3]">trending_down</span>
            </div>
            <div>
              <h4 className="mb-2 font-[Manrope] text-lg font-bold">Historical Analytics</h4>
              <p className="text-sm leading-relaxed text-[#c2c6d6]">
                Visualize pricing cycles over 12 months to predict the optimal window for procurement.
              </p>
            </div>
          </article>

          <article className="relative h-40 overflow-hidden rounded-xl bg-[#1c1b1b]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuASIVMgjIhh9cxe2uBagZT6s7ijcDuXtksmOpDCJ8F5djeC1agaZCMluyF8OftfjW61g0OiosY8WW78M9W-DQdr3QYCyeIMAIR-4QlNni_yCh1_UDcUL0VQD71d9BgoxTalLDUoShXbzRAVQOPhiywxzuVkIKKi8HzsIEUS8J0D1K6UJ85eDO5zcEPzZcFRJwGO0FN3UH72UmH4OMgs8_iaQvk9-yc_FAAYYaFJNoRIHzdFX79GHNVC4d_Ii0H8gjSERCBdgUHq48hn"
              alt="Abstract data visualization"
              className="h-full w-full object-cover opacity-40 mix-blend-overlay"
            />
            <div className="absolute inset-0 flex flex-col justify-end p-6">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#adc6ff]">Market Pulse</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}