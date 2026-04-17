import "server-only";
import { apiServerClient } from "../server";
import type { AlertItem } from "@/types/alert";

export async function getAlertsByUser(userId: string, limit = 100): Promise<AlertItem[]> {
  const url = new URL(`${apiServerClient.baseUrl}/alerts`);
  url.searchParams.set("userId", userId);
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url.toString(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load alerts (${response.status})`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Invalid alerts payload from API");
  }

  return data as AlertItem[];
}

