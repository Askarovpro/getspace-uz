import { NextRequest, NextResponse } from "next/server";
import {
  getAdminSessionCookieName,
  verifyAdminSession,
} from "@/lib/server/admin-session";

const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_LOGIN_API_PATH = "/api/admin/session/login";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function jsonResponse(body: unknown, status: number) {
  return NextResponse.json(body, { status });
}

function getExpectedOrigins(request: NextRequest) {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || request.nextUrl.host;
  const proto = forwardedProto || request.nextUrl.protocol.replace(/:$/, "");
  const origins = new Set([request.nextUrl.origin]);

  if (host && proto) {
    origins.add(`${proto}://${host}`);
  }

  return origins;
}

function isSameOriginRequest(request: NextRequest) {
  const expectedOrigins = getExpectedOrigins(request);
  const origin = request.headers.get("origin");

  if (origin) {
    return expectedOrigins.has(origin);
  }

  const referer = request.headers.get("referer");
  if (!referer) return false;

  try {
    return expectedOrigins.has(new URL(referer).origin);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  if (isAdminApi && !SAFE_METHODS.has(request.method)) {
    if (!isSameOriginRequest(request)) {
      return jsonResponse({ error: "Forbidden" }, 403);
    }
  }

  const session = await verifyAdminSession(
    request.cookies.get(getAdminSessionCookieName())?.value
  );

  if (isAdminApi) {
    if (!session && pathname !== ADMIN_LOGIN_API_PATH) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    return NextResponse.next();
  }

  const isLoginPage = pathname === ADMIN_LOGIN_PATH;

  if (!session && !isLoginPage) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ADMIN_LOGIN_PATH;
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session && isLoginPage) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    adminUrl.search = "";
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
