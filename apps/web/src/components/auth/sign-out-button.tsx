"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleSignOut() {
    setIsPending(true);
    try {
      await authClient.signOut();
      router.replace("/sign-in");
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      className="rounded-full p-2 text-[#e5e2e1]/70 transition-colors hover:bg-[#2a2a2a] disabled:opacity-60"
      aria-label="Sign out"
      title="Sign out"
    >
      <span className="material-symbols-outlined">{isPending ? "hourglass_top" : "logout"}</span>
    </button>
  );
}
