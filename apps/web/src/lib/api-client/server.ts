import "server-only";

export const apiServerClient = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
};