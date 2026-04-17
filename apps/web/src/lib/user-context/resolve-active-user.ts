import "server-only";
import { cookies } from "next/headers";
import { ACTIVE_USER_ID_COOKIE, ACTIVE_USER_QUERY_PARAM } from "./constants";

type SearchParamsLike = Record<string, string | string[] | undefined>;

export interface ActiveUserContext {
  userId: string | null;
  source: "cookie" | "query" | "env" | "none";
}

function normalizeUserId(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) {
    const first = value[0];
    return first && first.trim() ? first.trim() : null;
  }

  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function resolveActiveUserContext(searchParams?: SearchParamsLike): Promise<ActiveUserContext> {
  const cookieStore = await cookies();
  const cookieUserId = normalizeUserId(cookieStore.get(ACTIVE_USER_ID_COOKIE)?.value);

  if (cookieUserId) {
    return { userId: cookieUserId, source: "cookie" };
  }

  const queryUserId = normalizeUserId(searchParams?.[ACTIVE_USER_QUERY_PARAM]);
  if (queryUserId) {
    return { userId: queryUserId, source: "query" };
  }

  const envUserId = normalizeUserId(process.env.DASHBOARD_DEFAULT_USER_ID);
  if (envUserId) {
    return { userId: envUserId, source: "env" };
  }

  return { userId: null, source: "none" };
}

