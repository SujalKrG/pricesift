"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { createProduct } from "@/lib/api-client/endpoints/products-client";

interface AddProductFormProps {
  userId: string;
}

type SubmitState = "idle" | "submitting" | "success";

function isValidProductUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function dashboardHref(userId: string): string {
  return userId ? `/dashboard?userId=${encodeURIComponent(userId)}` : "/dashboard";
}

export function AddProductForm({ userId }: AddProductFormProps) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");

  const canSubmit = useMemo(() => submitState === "idle" && Boolean(userId), [submitState, userId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUrl = url.trim();
    setError(null);

    if (!userId) {
      setError("Missing user context. Open this page from your dashboard and try again.");
      return;
    }

    if (!trimmedUrl) {
      setError("Paste a product URL before starting ingestion.");
      return;
    }

    if (!isValidProductUrl(trimmedUrl)) {
      setError("Enter a valid product URL that starts with http:// or https://.");
      return;
    }

    setSubmitState("submitting");

    try {
      await createProduct({ userId, url: trimmedUrl });
      setSubmitState("success");
      router.push(dashboardHref(userId));
      router.refresh();
    } catch (error) {
      setSubmitState("idle");
      setError(error instanceof Error ? error.message : "PriceSift could not add this product. Try again.");
    }
  }

  return (
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <form
          onSubmit={handleSubmit}
          className="relative overflow-hidden rounded-xl border border-[#424754]/20 bg-[#1c1b1b] p-6 shadow-[0_40px_40px_-15px_rgba(0,0,0,0.35)] md:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_35%_10%,_#adc6ff_0%,_transparent_42%)]" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#4edea3]/10 blur-3xl" />

          <div className="relative">
            <div className="mb-8 flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#353534] text-[#adc6ff] shadow-2xl shadow-[#adc6ff]/5">
                <span className="material-symbols-outlined text-3xl">add_link</span>
              </div>
              <div>
                <h3 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#e5e2e1]">Start tracking from a link</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#c2c6d6]/75">
                  PriceSift will inspect the page, capture the current price, create the first snapshot, and add it to your watchlist.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <label htmlFor="product-url" className="block text-sm font-semibold text-[#e5e2e1]">
                Product URL
              </label>
              <div className="relative">
                <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#c2c6d6]/55">
                  link
                </span>
                <input
                  id="product-url"
                  name="url"
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="Paste product URL..."
                  autoComplete="url"
                  autoFocus
                  disabled={submitState !== "idle"}
                  className="w-full rounded-xl border border-[#424754]/30 bg-[#0e0e0e] py-4 pl-12 pr-4 text-sm text-[#e5e2e1] outline-none transition-all placeholder:text-[#c2c6d6]/35 focus:border-[#adc6ff]/60 focus:ring-4 focus:ring-[#adc6ff]/10 disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>
              <p className="text-xs leading-5 text-[#c2c6d6]/55">
                Use a direct product page link. Marketplace search pages and category pages may not contain readable pricing data.
              </p>
            </div>

            {error ? (
              <div className="mt-6 rounded-xl border border-[#ffb4ab]/25 bg-[#93000a]/15 p-4 text-sm text-[#ffdad6]" role="alert">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-base text-[#ffb4ab]">error</span>
                  <p>{error}</p>
                </div>
              </div>
            ) : null}

            {submitState === "success" ? (
              <div className="mt-6 rounded-xl border border-[#4edea3]/25 bg-[#4edea3]/10 p-4 text-sm text-[#d7ffe9]" role="status">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-base text-[#4edea3]">check_circle</span>
                  <p>Product added. Returning to your watchlist...</p>
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-br from-[#adc6ff] to-[#4d8eff] px-7 py-4 text-sm font-bold text-[#002e6a] shadow-xl shadow-[#adc6ff]/10 transition-all hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                {submitState === "submitting" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#002e6a]/30 border-t-[#002e6a]" />
                    Analyzing product...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl">monitoring</span>
                    Add Product
                  </>
                )}
              </button>

              <Link
                href={dashboardHref(userId)}
                className="inline-flex items-center justify-center rounded-xl px-5 py-4 text-sm font-medium text-[#c2c6d6]/75 transition-colors hover:bg-[#2a2a2a] hover:text-[#e5e2e1]"
              >
                Cancel
              </Link>
            </div>
          </div>
        </form>
      </div>

      <aside className="flex flex-col gap-6 lg:col-span-4">
        <div className="rounded-xl bg-[#201f1f] p-7 transition-colors hover:bg-[#2a2a2a]">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#353534] text-[#adc6ff]">
            <span className="material-symbols-outlined">travel_explore</span>
          </div>
          <h4 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">Live ingestion</h4>
          <p className="mt-2 text-sm leading-6 text-[#c2c6d6]/70">
            The backend scraper reads the page now instead of creating a placeholder product.
          </p>
        </div>

        <div className="rounded-xl bg-[#201f1f] p-7 transition-colors hover:bg-[#2a2a2a]">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#353534] text-[#4edea3]">
            <span className="material-symbols-outlined">timeline</span>
          </div>
          <h4 className="font-[Manrope] text-lg font-bold text-[#e5e2e1]">First snapshot</h4>
          <p className="mt-2 text-sm leading-6 text-[#c2c6d6]/70">
            PriceSift stores the current price immediately so future worker runs can detect real changes.
          </p>
        </div>

        <div className="relative h-40 overflow-hidden rounded-xl bg-[#1c1b1b]">
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_20%,_#adc6ff_0%,_transparent_35%),radial-gradient(circle_at_80%_70%,_#4edea3_0%,_transparent_30%)]" />
          <div className="absolute inset-0 flex flex-col justify-end p-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#adc6ff]">Signal Pipeline</span>
            <p className="mt-2 text-sm text-[#e5e2e1]/80">Ingest, snapshot, monitor, alert.</p>
          </div>
        </div>
      </aside>
    </section>
  );
}
