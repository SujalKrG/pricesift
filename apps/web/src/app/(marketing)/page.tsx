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
    <main className="min-h-screen bg-[#131313] px-6 py-16 text-[#e5e2e1]">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm uppercase tracking-[0.2em] text-[#adc6ff]">PriceSift</p>
        <h1 className="mt-4 font-[Manrope] text-4xl font-extrabold tracking-tight md:text-5xl">
          Premium price tracking and deal intelligence
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c2c6d6]/80">
          Track products, analyze price history, and get alerts when opportunities appear.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/sign-in"
            className="inline-flex items-center rounded-xl bg-gradient-to-br from-[#c6d8ff] to-[#5e98ff] px-5 py-3 text-sm font-bold text-[#002e6a]"
          >
            Sign in
          </Link>
          <Link href="/sign-up" className="inline-flex items-center rounded-xl bg-[#2a2a2a] px-5 py-3 text-sm font-semibold text-[#e5e2e1]">
            Create account
          </Link>
        </div>
      </div>
    </main>
  );
}
