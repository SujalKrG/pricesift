import "server-only";
import { apiServerClient } from "../server";
import type { DashboardProduct, ProductSnapshot } from "@/types/product";

export async function getProductsByUser(userId: string): Promise<DashboardProduct[]> {
  const url = new URL(`${apiServerClient.baseUrl}/products`);
  url.searchParams.set("userId", userId);

  const response = await fetch(url.toString(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load products (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid products payload from API");
  }

  return data as DashboardProduct[];
}

export async function getProductById(userId: string, productId: string): Promise<DashboardProduct> {
  const url = new URL(`${apiServerClient.baseUrl}/products/${productId}`);
  url.searchParams.set("userId", userId);

  const response = await fetch(url.toString(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load product (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!data || typeof data !== "object" || !("id" in data)) {
    throw new Error("Invalid product payload from API");
  }

  return data as DashboardProduct;
}

export async function getProductSnapshots(userId: string, productId: string, limit = 180): Promise<ProductSnapshot[]> {
  const url = new URL(`${apiServerClient.baseUrl}/products/${productId}/snapshots`);
  url.searchParams.set("userId", userId);
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url.toString(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load snapshots (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid snapshots payload from API");
  }

  return data as ProductSnapshot[];
}
