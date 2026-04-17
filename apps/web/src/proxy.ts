import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ACTIVE_USER_ID_COOKIE, ACTIVE_USER_QUERY_PARAM } from "@/lib/user-context/constants";

export function proxy(request: NextRequest) {
  const nextUrl = request.nextUrl.clone();
  const queryUserId = nextUrl.searchParams.get(ACTIVE_USER_QUERY_PARAM)?.trim();

  if (queryUserId) {
    nextUrl.searchParams.delete(ACTIVE_USER_QUERY_PARAM);

    const response = NextResponse.redirect(nextUrl);
    response.cookies.set({
      name: ACTIVE_USER_ID_COOKIE,
      value: queryUserId,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/alerts/:path*", "/products/:path*", "/settings/:path*"],
};
