"use client";

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-[#131313] px-6 pt-28 text-[#e5e2e1] md:px-12">
      <div className="mx-auto max-w-3xl rounded-xl border border-[#ffb4ab]/30 bg-[#3a2020] p-8">
        <h2 className="font-[Manrope] text-2xl font-extrabold text-[#ffdad6]">Dashboard failed to load</h2>
        <p className="mt-2 text-sm text-[#ffdad6]/80">{error.message || "Unexpected error"}</p>
        <button
          onClick={reset}
          className="mt-6 rounded-xl bg-[#adc6ff] px-5 py-2.5 text-sm font-semibold text-[#002e6a] transition-transform hover:scale-[1.02]"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}