"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Mode = "sign-in" | "sign-up";

interface AuthFormProps {
  mode: Mode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignUp = mode === "sign-up";
  const submitLabel = isSignUp ? "Create account" : "Sign in";
  const heading = isSignUp ? "Create your account" : "Sign in";
  const subtitle = isSignUp
    ? "Create your PriceSift account to start tracking products and alerts."
    : "Sign in to continue to your PriceSift workspace.";

  const canSubmit = useMemo(() => {
    if (!email.trim() || !password.trim()) {
      return false;
    }
    if (isSignUp && !name.trim()) {
      return false;
    }
    return !isSubmitting;
  }, [email, isSignUp, isSubmitting, name, password]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        const { error: signUpError } = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          callbackURL: "/dashboard",
        });

        if (signUpError) {
          setError(signUpError.message ?? "Unable to create account.");
          return;
        }
      } else {
        const { error: signInError } = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: "/dashboard",
          rememberMe: true,
        });

        if (signInError) {
          setError(signInError.message ?? "Invalid email or password.");
          return;
        }
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (submitError: unknown) {
      const message = submitError instanceof Error ? submitError.message : "Authentication failed. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[#424754]/25 bg-[#1b1b1b] p-7 shadow-[0_24px_34px_-24px_rgba(0,0,0,0.55)]">
      <h1 className="font-[Manrope] text-3xl font-extrabold tracking-tight text-[#e5e2e1]">{heading}</h1>
      <p className="mt-2 text-sm text-[#c2c6d6]/78">{subtitle}</p>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        {isSignUp ? (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c6d6]/72">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#424754]/30 bg-[#111214] px-4 py-3 text-sm text-[#e5e2e1] outline-none focus:border-[#adc6ff]/60 focus:ring-4 focus:ring-[#adc6ff]/10"
              placeholder="Your name"
            />
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c6d6]/72">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#424754]/30 bg-[#111214] px-4 py-3 text-sm text-[#e5e2e1] outline-none focus:border-[#adc6ff]/60 focus:ring-4 focus:ring-[#adc6ff]/10"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c6d6]/72">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#424754]/30 bg-[#111214] px-4 py-3 text-sm text-[#e5e2e1] outline-none focus:border-[#adc6ff]/60 focus:ring-4 focus:ring-[#adc6ff]/10"
            placeholder="Your password"
          />
        </div>

        {error ? (
          <div className="rounded-xl border border-[#ffb4ab]/25 bg-[#93000a]/15 p-3 text-sm text-[#ffdad6]">{error}</div>
        ) : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#c6d8ff] to-[#5e98ff] px-5 py-3 text-sm font-bold text-[#002e6a] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Please wait..." : submitLabel}
        </button>
      </form>

      <p className="mt-5 text-sm text-[#c2c6d6]/78">
        {isSignUp ? "Already have an account?" : "New to PriceSift?"}{" "}
        <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="font-semibold text-[#adc6ff] hover:underline">
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
