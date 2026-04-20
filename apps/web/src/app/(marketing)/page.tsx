import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="relative isolate min-h-screen bg-[linear-gradient(180deg,#0f0f10_0%,#121214_100%)] text-[#e5e2e1]">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="ambient-base-gradient" />
        <div className="ambient-orb ambient-orb-a" />
        <div className="ambient-orb ambient-orb-b" />
        <div className="ambient-orb ambient-orb-c" />
        <div className="ambient-texture" />
      </div>

      <header className="fixed top-0 z-50 w-full border-b border-[#424754]/20 bg-[#131313]/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#adc6ff]" style={{ fontVariationSettings: "'FILL' 1" }}>
              monitoring
            </span>
            <span className="font-[Manrope] text-xl font-extrabold tracking-tight">PriceSift</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-[#c2c6d6] md:flex">
            <a href="#features" className="transition-colors hover:text-[#adc6ff]">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#adc6ff]">
              How it works
            </a>
            <a href="#preview" className="transition-colors hover:text-[#adc6ff]">
              Preview
            </a>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/sign-in" className="rounded-xl px-4 py-2 text-sm font-semibold text-[#e5e2e1]/80 transition-colors hover:bg-[#2a2a2a]">
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-xl bg-gradient-to-br from-[#c6d8ff] to-[#5e98ff] px-4 py-2 text-sm font-bold text-[#002e6a] shadow-lg shadow-[#adc6ff]/10 transition-all hover:-translate-y-0.5 hover:shadow-[#adc6ff]/20"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 pb-24 pt-32 md:px-8">
        <section className="section-reveal mx-auto mb-24 max-w-7xl scroll-mt-28 text-center">
          <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-[#424754]/30 bg-[#201f1f] px-4 py-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#adc6ff]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#4edea3]" />
            Built for real price tracking
          </div>
          <h1 className="mx-auto max-w-5xl font-[Manrope] text-5xl font-extrabold tracking-tight md:text-7xl">
            Track prices. Know the best time to buy.
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-[#c2c6d6]/85">
            PriceSift helps you monitor product prices, inspect change history, and get alerts when a drop or target price matters.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="cta-primary inline-flex min-w-52 items-center justify-center rounded-xl bg-gradient-to-br from-[#adc6ff] to-[#5e98ff] px-6 py-4 text-base font-bold text-[#002e6a] shadow-lg shadow-[#adc6ff]/10 transition-all hover:-translate-y-0.5 hover:shadow-[#adc6ff]/25 active:translate-y-0.5"
            >
              Get Started
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex min-w-52 items-center justify-center rounded-xl bg-[#2a2a2a]/90 px-6 py-4 text-base font-semibold text-[#e5e2e1] transition-all hover:-translate-y-0.5 hover:bg-[#353534] active:translate-y-0.5"
            >
              Sign In
            </Link>
          </div>
        </section>

        <section id="preview" className="section-reveal section-reveal-delay-1 mx-auto mb-32 max-w-7xl scroll-mt-28" aria-labelledby="preview-title">
          <div className="card-polish relative overflow-hidden rounded-2xl border border-[#424754]/20 bg-[#1c1b1b] p-4 shadow-2xl shadow-black/30 transition-all duration-300 hover:border-[#adc6ff]/35 hover:shadow-[#adc6ff]/10 md:p-6">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(173,198,255,0.16),transparent_35%),radial-gradient(circle_at_90%_90%,rgba(78,222,163,0.1),transparent_30%)]" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,rgba(173,198,255,0.09)_0%,transparent_100%)]" />
            <div className="relative grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
              <aside className="card-polish rounded-xl border border-[#424754]/25 bg-[#161616] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#c2c6d6]/60">Workspace</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3 rounded-xl bg-[#201f1f] px-3 py-2 text-[#adc6ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                    <span className="material-symbols-outlined text-base">visibility</span>Watchlist
                  </div>
                  <div className="flex items-center gap-3 rounded-xl px-3 py-2 text-[#c2c6d6]/80">
                    <span className="material-symbols-outlined text-base">notifications_active</span>Alerts
                  </div>
                  <div className="flex items-center gap-3 rounded-xl px-3 py-2 text-[#c2c6d6]/80">
                    <span className="material-symbols-outlined text-base">insights</span>Product Detail
                  </div>
                  <div className="flex items-center gap-3 rounded-xl px-3 py-2 text-[#c2c6d6]/80">
                    <span className="material-symbols-outlined text-base">settings</span>Settings
                  </div>
                </div>
              </aside>

              <div className="card-polish rounded-xl border border-[#424754]/25 bg-[#161616] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 id="preview-title" className="font-[Manrope] text-2xl font-bold tracking-tight">
                      Watchlist Preview
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#4edea3]/35 bg-[#4edea3]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4edea3]">
                      <span className="status-dot h-1.5 w-1.5 rounded-full bg-[#4edea3]" />
                      Tracking active
                    </span>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="rounded-lg bg-[#201f1f] px-3 py-1 text-[#adc6ff]">All</span>
                    <span className="rounded-lg bg-[#2a2a2a] px-3 py-1 text-[#e5e2e1]/80">In Stock</span>
                    <span className="rounded-lg bg-[#2a2a2a] px-3 py-1 text-[#e5e2e1]/80">Lowest</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <article className="card-polish rounded-xl border border-[#424754]/20 bg-[#1f1f1f] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#adc6ff]/25 hover:shadow-lg hover:shadow-[#adc6ff]/10">
                    <div className="mb-4 aspect-[4/3] rounded-lg bg-[#2a2a2a] p-3">
                      <div className="h-full rounded-md border border-[#424754]/30 bg-[radial-gradient(circle_at_70%_20%,rgba(173,198,255,0.3),transparent_50%)]" />
                    </div>
                    <p className="line-clamp-1 font-[Manrope] text-xl font-bold">Nothing Phone (4a)</p>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs uppercase tracking-wide text-[#c2c6d6]/65">
                      <span>Flipkart | Tracking</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#201f1f] px-2 py-0.5 normal-case tracking-normal text-[#c2c6d6]/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#4edea3]" />Last checked recently
                      </span>
                    </div>
                    <p className="mt-4 text-4xl font-extrabold tracking-tight">₹34,999</p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-[#4edea3]">
                      <span className="material-symbols-outlined text-base">trending_down</span>Recent drop signal
                    </p>
                  </article>

                  <article className="card-polish rounded-xl border border-dashed border-[#424754]/35 bg-[#151515] p-4 transition-colors hover:border-[#adc6ff]/30 hover:bg-[#1a1a1a]">
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#2a2a2a] text-[#adc6ff]/70">
                        <span className="material-symbols-outlined text-3xl">add_circle</span>
                      </div>
                      <p className="font-[Manrope] text-2xl font-bold">Track more products</p>
                      <p className="mt-2 max-w-xs text-sm text-[#c2c6d6]/75">Add product URLs and keep monitoring prices over time.</p>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="section-reveal section-reveal-delay-2 mx-auto mb-32 max-w-7xl scroll-mt-28" aria-labelledby="features-title">
          <div className="mb-10">
            <p className="text-sm uppercase tracking-[0.2em] text-[#adc6ff]">Core Features</p>
            <h2 id="features-title" className="mt-3 font-[Manrope] text-4xl font-bold tracking-tight">
              Everything you need to track buying timing
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: "monitoring",
                title: "Price Tracking",
                body: "Track product prices continuously and keep a reliable watchlist in one dashboard.",
              },
              {
                icon: "notifications_active",
                title: "Smart Alerts",
                body: "Get alerts when prices drop or hit your target so you can act at the right moment.",
              },
              {
                icon: "query_stats",
                title: "Product Detail",
                body: "Inspect product-level price history and summary stats before making a purchase decision.",
              },
              {
                icon: "send",
                title: "Telegram Delivery",
                body: "Connect Telegram in settings and receive alert notifications in your preferred chat.",
              },
            ].map((feature) => (
              <article
                key={feature.title}
                className="card-polish rounded-xl border border-[#424754]/25 bg-[#1c1b1b] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#adc6ff]/30 hover:shadow-xl hover:shadow-[#adc6ff]/5"
              >
                <span className="material-symbols-outlined mb-5 text-3xl text-[#adc6ff]">{feature.icon}</span>
                <h3 className="font-[Manrope] text-xl font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#c2c6d6]/78">{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-reveal section-reveal-delay-3 mx-auto mb-32 grid max-w-7xl grid-cols-1 gap-10 rounded-2xl border border-[#424754]/20 bg-[#1c1b1b] p-7 shadow-xl shadow-black/20 md:p-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <div className="card-polish rounded-xl border border-[#424754]/20 bg-[#161616] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <p className="text-xs uppercase tracking-[0.15em] text-[#adc6ff]">Product Detail</p>
              <div className="mt-4 rounded-lg border border-[#424754]/25 bg-[#1f1f1f] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-[Manrope] text-lg font-bold">Price History</p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#201f1f] px-2 py-1 text-xs text-[#c2c6d6]/80">90D</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#4edea3]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#4edea3]">
                      <span className="status-dot h-1.5 w-1.5 rounded-full bg-[#4edea3]" />
                      Monitoring
                    </span>
                  </div>
                </div>
                <div className="h-40 rounded-md border border-[#424754]/20 bg-[linear-gradient(180deg,rgba(173,198,255,0.16)_0%,rgba(173,198,255,0)_100%)] p-3">
                  <svg viewBox="0 0 100 36" className="h-full w-full text-[#adc6ff]">
                    <path d="M0 24 Q 20 18, 38 22 T 72 14 T 100 10" fill="none" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-md bg-[#201f1f] p-3">
                    <p className="text-[#c2c6d6]/65">Lowest</p>
                    <p className="mt-1 font-bold text-[#4edea3]">₹34,999</p>
                  </div>
                  <div className="rounded-md bg-[#201f1f] p-3">
                    <p className="text-[#c2c6d6]/65">Average</p>
                    <p className="mt-1 font-bold">₹38,450</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="text-sm uppercase tracking-[0.2em] text-[#adc6ff]">Deep Dive</p>
            <h2 className="mt-3 font-[Manrope] text-4xl font-bold tracking-tight">From quick scan to product-level insight</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#c2c6d6]/82">
              PriceSift product pages show current price context and history in one place, so you can decide whether to buy now or wait.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#e5e2e1]/90">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3]">check_circle</span>Current price against tracked history
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3]">check_circle</span>Simple lowest, highest, and average stats
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3]">check_circle</span>Alert controls and Telegram status from settings
              </li>
            </ul>
          </div>
        </section>

        <section id="how-it-works" className="section-reveal section-reveal-delay-4 mx-auto mb-32 max-w-7xl scroll-mt-28 text-center" aria-labelledby="how-title">
          <h2 id="how-title" className="font-[Manrope] text-4xl font-bold tracking-tight">
            How it works
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { step: "1", title: "Add product URL", body: "Paste a product page link and start tracking instantly." },
              { step: "2", title: "Monitor changes", body: "PriceSift stores snapshots and watches for meaningful movement." },
              { step: "3", title: "Get alerts", body: "Receive alerts when prices drop or hit your target threshold." },
            ].map((item) => (
              <article
                key={item.step}
                className="card-polish rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#adc6ff]/25 hover:bg-[#1f1f1f]"
              >
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#424754]/30 bg-[#201f1f] text-lg font-bold text-[#adc6ff]">
                  {item.step}
                </div>
                <h3 className="font-[Manrope] text-2xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#c2c6d6]/78">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-reveal section-reveal-delay-5 mx-auto mb-28 max-w-4xl rounded-2xl border border-[#424754]/20 bg-[#151515] p-10 text-center shadow-lg shadow-black/20">
          <span className="material-symbols-outlined text-5xl text-[#adc6ff]">shield_with_heart</span>
          <h2 className="mt-5 font-[Manrope] text-3xl font-bold tracking-tight">Built for clarity, not noise</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#c2c6d6]/82">
            PriceSift is designed to help you make smarter timing decisions with clean tracking, transparent signals, and actionable alerts.
          </p>
          <p className="mt-3 text-sm text-[#c2c6d6]/72">Built to surface meaningful price signals without clutter.</p>
        </section>

        <section className="section-reveal section-reveal-delay-6 mx-auto mb-16 max-w-7xl">
          <div className="card-polish relative overflow-hidden rounded-2xl border border-[#424754]/25 bg-gradient-to-tr from-[#1c1b1b] to-[#232325] px-8 py-16 text-center shadow-2xl shadow-black/30">
            <div className="final-cta-glow pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(173,198,255,0.2),transparent_45%)]" />
            <div className="final-cta-glow-secondary pointer-events-none absolute -bottom-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#adc6ff]/10 blur-3xl" />
            <h2 className="relative font-[Manrope] text-4xl font-extrabold tracking-tight md:text-5xl">Start tracking smarter today</h2>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/sign-up"
                className="cta-primary inline-flex min-w-52 items-center justify-center rounded-xl bg-gradient-to-br from-[#adc6ff] to-[#5e98ff] px-7 py-4 text-base font-bold text-[#002e6a] shadow-lg shadow-[#adc6ff]/10 transition-all hover:-translate-y-0.5 hover:shadow-[#adc6ff]/25 active:translate-y-0.5"
              >
                Get Started
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex min-w-52 items-center justify-center rounded-xl bg-[#2a2a2a]/90 px-7 py-4 text-base font-semibold transition-all hover:-translate-y-0.5 hover:bg-[#353534]"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#424754]/20 bg-[#1c1b1b]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-6 py-12 text-sm text-[#c2c6d6]/70 md:flex-row md:items-start md:px-8">
          <div className="max-w-sm text-center md:text-left">
            <div className="flex items-center justify-center gap-2 md:justify-start">
              <span className="material-symbols-outlined text-[#adc6ff]" style={{ fontVariationSettings: "'FILL' 1" }}>
                monitoring
              </span>
              <span className="font-[Manrope] text-base font-bold text-[#e5e2e1]">PriceSift</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#c2c6d6]/75">
              Track product prices, review history, and receive alerts when conditions matter.
            </p>
            <p className="mt-3">© {new Date().getFullYear()} PriceSift</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a href="#features" className="hover:text-[#e5e2e1]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#e5e2e1]">
              How it works
            </a>
            <Link href="/sign-in" className="hover:text-[#e5e2e1]">
              Sign in
            </Link>
            <Link href="/sign-up" className="hover:text-[#e5e2e1]">
              Sign up
            </Link>
          </div>
        </div>
      </footer>

      <style>{`
        .ambient-base-gradient {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 50% -10%, rgba(173, 198, 255, 0.09), transparent 55%),
            radial-gradient(circle at 15% 8%, rgba(130, 120, 255, 0.08), transparent 45%);
          opacity: 0.95;
        }

        .ambient-orb {
          position: absolute;
          border-radius: 9999px;
          filter: blur(120px);
          opacity: 0.2;
          will-change: transform, opacity;
          mix-blend-mode: screen;
        }

        .ambient-orb-a {
          width: 30rem;
          height: 30rem;
          top: -7rem;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(173, 198, 255, 0.42);
          animation: orb-drift-a 24s ease-in-out infinite alternate;
        }

        .ambient-orb-b {
          width: 24rem;
          height: 24rem;
          top: 3rem;
          right: -6rem;
          background: rgba(137, 129, 255, 0.3);
          animation: orb-drift-b 30s ease-in-out infinite alternate;
        }

        .ambient-orb-c {
          width: 20rem;
          height: 20rem;
          bottom: -9rem;
          left: -5rem;
          background: rgba(173, 198, 255, 0.22);
          animation: orb-drift-c 34s ease-in-out infinite alternate;
        }

        .ambient-texture {
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(rgba(255, 255, 255, 0.18) 0.45px, transparent 0.45px),
            radial-gradient(rgba(120, 125, 150, 0.14) 0.35px, transparent 0.35px);
          background-size: 3px 3px, 4px 4px;
          background-position: 0 0, 1px 1px;
          opacity: 0.05;
          mix-blend-mode: soft-light;
        }

        .section-reveal {
          animation: section-reveal 800ms ease-out both;
        }

        .section-reveal-delay-1 {
          animation-delay: 70ms;
        }

        .section-reveal-delay-2 {
          animation-delay: 120ms;
        }

        .section-reveal-delay-3 {
          animation-delay: 170ms;
        }

        .section-reveal-delay-4 {
          animation-delay: 220ms;
        }

        .section-reveal-delay-5 {
          animation-delay: 260ms;
        }

        .section-reveal-delay-6 {
          animation-delay: 300ms;
        }

        .card-polish {
          transition:
            transform 260ms ease,
            box-shadow 260ms ease,
            border-color 260ms ease,
            background-color 260ms ease;
        }

        .card-polish:hover {
          transform: translateY(-2px) scale(1.005);
        }

        .cta-primary {
          position: relative;
          overflow: hidden;
        }

        .cta-primary::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            120deg,
            transparent 20%,
            rgba(255, 255, 255, 0.28) 45%,
            transparent 70%
          );
          transform: translateX(-135%);
          transition: transform 600ms ease;
          pointer-events: none;
        }

        .cta-primary:hover::after {
          transform: translateX(130%);
        }

        .status-dot {
          animation: status-pulse 2.2s ease-in-out infinite;
        }

        .final-cta-glow {
          animation: glow-breathe 7s ease-in-out infinite;
        }

        .final-cta-glow-secondary {
          animation: glow-drift 10s ease-in-out infinite alternate;
        }

        @keyframes orb-drift-a {
          0% {
            transform: translate3d(-50%, 0, 0) scale(1);
            opacity: 0.18;
          }
          100% {
            transform: translate3d(calc(-50% + 2.4rem), 1.8rem, 0) scale(1.08);
            opacity: 0.27;
          }
        }

        @keyframes orb-drift-b {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 0.16;
          }
          100% {
            transform: translate3d(-2.8rem, 2rem, 0) scale(1.08);
            opacity: 0.24;
          }
        }

        @keyframes orb-drift-c {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 0.14;
          }
          100% {
            transform: translate3d(2.2rem, -2.1rem, 0) scale(1.07);
            opacity: 0.22;
          }
        }

        @keyframes section-reveal {
          0% {
            opacity: 0;
            transform: translateY(12px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes status-pulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.22);
            opacity: 0.65;
          }
        }

        @keyframes glow-breathe {
          0%,
          100% {
            opacity: 0.75;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes glow-drift {
          0% {
            transform: translate(-50%, 0);
            opacity: 0.55;
          }
          100% {
            transform: translate(-48%, -9px);
            opacity: 0.82;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ambient-orb,
          .section-reveal,
          .status-dot,
          .final-cta-glow,
          .final-cta-glow-secondary {
            animation: none !important;
          }

          .card-polish,
          .cta-primary,
          .cta-primary::after {
            transition: none !important;
          }
        }

      `}</style>
    </div>
  );
}
