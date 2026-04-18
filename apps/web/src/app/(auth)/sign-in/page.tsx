import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#131313] px-6 py-16 text-[#e5e2e1]">
      <div className="mx-auto mb-8 max-w-md text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-[#adc6ff]">PriceSift</p>
      </div>
      <AuthForm mode="sign-in" />
    </main>
  );
}

