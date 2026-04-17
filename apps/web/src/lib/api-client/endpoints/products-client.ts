"use client";

import { apiClient } from "../client";
import type { DashboardProduct } from "@/types/product";

interface CreateProductInput {
  userId: string;
  url: string;
}

interface ApiErrorPayload {
  message?: unknown;
  error?: unknown;
  statusCode?: unknown;
}

export class ProductCreateError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ProductCreateError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractApiMessage(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }

  const { message, error } = payload as ApiErrorPayload;

  if (typeof message === "string") {
    return message;
  }

  if (Array.isArray(message) && message.every((item) => typeof item === "string")) {
    return message.join(" ");
  }

  if (typeof error === "string") {
    return error;
  }

  return null;
}

function friendlyCreateError(status: number, payload: unknown): string {
  const apiMessage = extractApiMessage(payload);

  if (status === 400) {
    return apiMessage ?? "That link does not look like a supported product URL.";
  }

  if (status === 404) {
    return "We could not find your user context. Reopen this page from the dashboard and try again.";
  }

  if (status === 409) {
    return "This product is already in your watchlist.";
  }

  if (status === 422) {
    return "PriceSift could not read product details from that page. Try a direct product URL.";
  }

  if (status >= 500) {
    return "The ingestion service is unavailable right now. Try again in a moment.";
  }

  return apiMessage ?? "PriceSift could not add this product. Check the link and try again.";
}

async function readErrorPayload(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function createProduct(input: CreateProductInput): Promise<DashboardProduct> {
  const response = await fetch(`${apiClient.baseUrl}/products`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify(input),
  }).catch(() => {
    throw new ProductCreateError("PriceSift could not reach the ingestion service. Check that the API is running.");
  });

  if (!response.ok) {
    const payload = await readErrorPayload(response);
    throw new ProductCreateError(friendlyCreateError(response.status, payload), response.status);
  }

  const data: unknown = await response.json();

  if (!isRecord(data) || typeof data.id !== "string") {
    throw new ProductCreateError("PriceSift received an invalid product response from the API.");
  }

  return data as unknown as DashboardProduct;
}
