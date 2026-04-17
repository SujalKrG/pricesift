import "server-only";
import type { SettingsPayload } from "@/types/settings";
import { apiServerClient } from "../server";

export async function getSettingsByUser(userId: string): Promise<SettingsPayload> {
  const url = new URL(`${apiServerClient.baseUrl}/settings`);
  url.searchParams.set("userId", userId);

  const response = await fetch(url.toString(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load settings (${response.status})`);
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("user" in data)) {
    throw new Error("Invalid settings payload from API");
  }

  return data as SettingsPayload;
}

